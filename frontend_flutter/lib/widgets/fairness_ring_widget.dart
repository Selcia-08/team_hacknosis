import 'package:flutter/material.dart';
import 'dart:math' as math;

class FairnessRingWidget extends StatelessWidget {
  final double giniCoefficient;
  final double size;

  const FairnessRingWidget({
    super.key,
    required this.giniCoefficient,
    this.size = 150,
  });

  @override
  Widget build(BuildContext context) {
    final score = 1.0 - giniCoefficient; // Convert Gini to fairness score (0-1)
    final percentage = (score * 100).toInt();
    
    final color = _getColor(giniCoefficient);
    final status = _getStatus(giniCoefficient);

    return Column(
      children: [
        SizedBox(
          width: size,
          height: size,
          child: Stack(
            alignment: Alignment.center,
            children: [
              // Background circle
              CustomPaint(
                size: Size(size, size),
                painter: _RingPainter(
                  progress: 1.0,
                  color: color.withOpacity(0.2),
                  strokeWidth: 20,
                ),
              ),
              // Progress circle
              CustomPaint(
                size: Size(size, size),
                painter: _RingPainter(
                  progress: score,
                  color: color,
                  strokeWidth: 20,
                ),
              ),
              // Center text
              Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    '$percentage%',
                    style: TextStyle(
                      fontSize: size * 0.2,
                      fontWeight: FontWeight.bold,
                      color: color,
                    ),
                  ),
                  Text(
                    'Fair',
                    style: TextStyle(
                      fontSize: size * 0.08,
                      color: Colors.grey,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Text(
          status,
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: color,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          'Gini Coefficient: ${giniCoefficient.toStringAsFixed(3)}',
          style: const TextStyle(fontSize: 14, color: Colors.grey),
        ),
      ],
    );
  }

  Color _getColor(double gini) {
    if (gini < 0.3) return Colors.green;
    if (gini < 0.4) return Colors.lightGreen;
    if (gini < 0.5) return Colors.orange;
    return Colors.red;
  }

  String _getStatus(double gini) {
    if (gini < 0.3) return 'Excellent Fairness';
    if (gini < 0.4) return 'Good Fairness';
    if (gini < 0.5) return 'Fair Distribution';
    return 'Poor Distribution';
  }
}

class _RingPainter extends CustomPainter {
  final double progress;
  final Color color;
  final double strokeWidth;

  _RingPainter({
    required this.progress,
    required this.color,
    required this.strokeWidth,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width - strokeWidth) / 2;

    final paint = Paint()
      ..color = color
      ..strokeWidth = strokeWidth
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;

    const startAngle = -math.pi / 2;
    final sweepAngle = 2 * math.pi * progress;

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      startAngle,
      sweepAngle,
      false,
      paint,
    );
  }

  @override
  bool shouldRepaint(_RingPainter oldDelegate) {
    return oldDelegate.progress != progress ||
        oldDelegate.color != color ||
        oldDelegate.strokeWidth != strokeWidth;
  }
}
