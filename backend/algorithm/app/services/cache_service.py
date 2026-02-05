"""
Cache service for the Fair Dispatch System.
Uses Redis for caching frequently accessed data.
"""

import os
import json
from typing import Optional, Any
import redis.asyncio as redis
from datetime import timedelta


class CacheService:
    """
    Service for caching data with Redis.
    Improves performance for frequently accessed data.
    """

    def __init__(self):
        """Initialize cache service"""
        redis_url = os.getenv('REDIS_URL', 'redis://localhost:6379')
        self.redis_client: Optional[redis.Redis] = None
        self.redis_url = redis_url
        self.enabled = True

    async def connect(self):
        """Establish Redis connection"""
        try:
            self.redis_client = await redis.from_url(
                self.redis_url,
                encoding="utf-8",
                decode_responses=True
            )
            # Test connection
            await self.redis_client.ping()
            print("✅ Redis connection established")
        except Exception as e:
            print(f"⚠️  Redis connection failed: {e}. Caching disabled.")
            self.enabled = False

    async def disconnect(self):
        """Close Redis connection"""
        if self.redis_client:
            await self.redis_client.close()
            print("Redis connection closed")

    async def get(self, key: str) -> Optional[Any]:
        """
        Get value from cache.
        
        Args:
            key: Cache key
            
        Returns:
            Cached value or None
        """
        if not self.enabled or not self.redis_client:
            return None
        
        try:
            value = await self.redis_client.get(key)
            if value:
                return json.loads(value)
            return None
        except Exception as e:
            print(f"Cache get error: {e}")
            return None

    async def set(
        self,
        key: str,
        value: Any,
        expire: int = 300
    ) -> bool:
        """
        Set value in cache with expiration.
        
        Args:
            key: Cache key
            value: Value to cache (will be JSON serialized)
            expire: Expiration time in seconds (default 5 minutes)
            
        Returns:
            Success status
        """
        if not self.enabled or not self.redis_client:
            return False
        
        try:
            json_value = json.dumps(value)
            await self.redis_client.setex(key, expire, json_value)
            return True
        except Exception as e:
            print(f"Cache set error: {e}")
            return False

    async def delete(self, key: str) -> bool:
        """
        Delete value from cache.
        
        Args:
            key: Cache key
            
        Returns:
            Success status
        """
        if not self.enabled or not self.redis_client:
            return False
        
        try:
            await self.redis_client.delete(key)
            return True
        except Exception as e:
            print(f"Cache delete error: {e}")
            return False

    async def exists(self, key: str) -> bool:
        """
        Check if key exists in cache.
        
        Args:
            key: Cache key
            
        Returns:
            True if exists
        """
        if not self.enabled or not self.redis_client:
            return False
        
        try:
            return await self.redis_client.exists(key) > 0
        except Exception as e:
            print(f"Cache exists error: {e}")
            return False

    # ========================================================================
    # Helper methods for common caching patterns
    # ========================================================================

    async def cache_weather(self, location_key: str, weather_data: dict) -> bool:
        """Cache weather data for 30 minutes"""
        return await self.set(f"weather:{location_key}", weather_data, expire=1800)

    async def get_cached_weather(self, location_key: str) -> Optional[dict]:
        """Get cached weather data"""
        return await self.get(f"weather:{location_key}")

    async def cache_fairness_metrics(self, person_id: str, metrics: dict) -> bool:
        """Cache fairness metrics for 5 minutes"""
        return await self.set(f"fairness:{person_id}", metrics, expire=300)

    async def get_cached_fairness_metrics(self, person_id: str) -> Optional[dict]:
        """Get cached fairness metrics"""
        return await self.get(f"fairness:{person_id}")

    async def cache_assignments(self, cache_key: str, assignments: list) -> bool:
        """Cache assignment results for 10 minutes"""
        return await self.set(f"assignments:{cache_key}", assignments, expire=600)

    async def get_cached_assignments(self, cache_key: str) -> Optional[list]:
        """Get cached assignments"""
        return await self.get(f"assignments:{cache_key}")

    async def invalidate_pattern(self, pattern: str) -> int:
        """
        Invalidate all keys matching a pattern.
        
        Args:
            pattern: Key pattern (e.g., "fairness:*")
            
        Returns:
            Number of keys deleted
        """
        if not self.enabled or not self.redis_client:
            return 0
        
        try:
            keys = []
            async for key in self.redis_client.scan_iter(match=pattern):
                keys.append(key)
            
            if keys:
                return await self.redis_client.delete(*keys)
            return 0
        except Exception as e:
            print(f"Cache invalidate error: {e}")
            return 0
