import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:fair_dispatch_flutter/widgets/metrics_card.dart';

void main() {
  group('MetricsCard Widget Tests', () {
    testWidgets('MetricsCard displays title, value, and subtitle', (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: MetricsCard(
              title: 'Total Drivers',
              value: '12',
              subtitle: '9 active',
              icon: Icons.people,
              color: Colors.blue,
            ),
          ),
        ),
      );

      expect(find.text('Total Drivers'), findsOneWidget);
      expect(find.text('12'), findsOneWidget);
      expect(find.text('9 active'), findsOneWidget);
      expect(find.byIcon(Icons.people), findsOneWidget);
    });
  });
}
