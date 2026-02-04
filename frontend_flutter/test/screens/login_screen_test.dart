import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:fair_dispatch_flutter/screens/login_screen.dart';
import 'package:provider/provider.dart';
import 'package:fair_dispatch_flutter/providers/auth_provider.dart';

void main() {
  group('LoginScreen Widget Tests', () {
    testWidgets('LoginScreen displays all required fields', (WidgetTester tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: ChangeNotifierProvider(
            create: (_) => AuthProvider(),
            child: const LoginScreen(),
          ),
        ),
      );

      expect(find.text('Fair Dispatch'), findsOneWidget);
      expect(find.text('Admin Dashboard'), findsOneWidget);
      expect(find.byType(TextFormField), findsNWidgets(2));
      expect(find.text('Login'), findsOneWidget);
    });

    testWidgets('LoginScreen validates empty fields', (WidgetTester tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: ChangeNotifierProvider(
            create: (_) => AuthProvider(),
            child: const LoginScreen(),
          ),
        ),
      );

      // Tap login button without entering credentials
      await tester.tap(find.text('Login'));
      await tester.pump();

      expect(find.text('Please enter username'), findsOneWidget);
      expect(find.text('Please enter password'), findsOneWidget);
    });
  });
}
