
from django.test import TestCase, override_settings
from django.core import mail
from rest_framework.test import APIClient

from apps.contact.models import ContactEnquiry


@override_settings(
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
    DEFAULT_FROM_EMAIL='ri.responsibleindividuals@gmail.com',
    VOLUNTEER_ADMIN_EMAIL='ri.responsibleindividuals@gmail.com',
)
class ContactEnquiryEmailTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.payload = {
            'name': 'Test User',
            'email': 'test@example.com',
            'phone': '+919876543210',
            'department': 'GENERAL',
            'subject': 'Website enquiry test',
            'message': 'This is a test enquiry.',
        }

    def test_enquiry_is_saved_and_notification_email_is_sent(self):
        response = self.client.post(
            '/api/v1/contact/enquiries/',
            self.payload,
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactEnquiry.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 1)

        sent_email = mail.outbox[0]
        self.assertEqual(
            sent_email.to,
            ['ri.responsibleindividuals@gmail.com'],
        )
        self.assertIn('Website enquiry test', sent_email.subject)
        self.assertIn('Test User', sent_email.body)
        self.assertIn('This is a test enquiry.', sent_email.body)

    def test_enquiry_is_saved_even_when_email_delivery_fails(self):
        from unittest.mock import patch

        with patch(
            'apps.contact.views.send_mail',
            side_effect=Exception('SMTP connection failed'),
        ):
            response = self.client.post(
                '/api/v1/contact/enquiries/',
                self.payload,
                format='json',
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(ContactEnquiry.objects.count(), 1)
