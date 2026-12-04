
import logging

from django.conf import settings
from django.core.mail import send_mail
from rest_framework import viewsets, permissions, status, generics
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import ContactEnquiry, NewsletterSubscriber
from .serializers import ContactEnquirySerializer, NewsletterSubscriberSerializer
from apps.accounts.permissions import IsAdminUserOrStaff

logger = logging.getLogger(__name__)


class ContactEnquiryViewSet(viewsets.ModelViewSet):
    queryset = ContactEnquiry.objects.all()
    serializer_class = ContactEnquirySerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['department', 'status']

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [IsAdminUserOrStaff()]

    def perform_create(self, serializer):
        enquiry = serializer.save()

        recipient = getattr(settings, 'VOLUNTEER_ADMIN_EMAIL', '')

        if not recipient:
            logger.error("Contact enquiry notification recipient is not configured.")
            return

        subject = f"New Contact Enquiry: {enquiry.subject}"

        message = (
            "A new enquiry has been submitted through the Responsible Individuals website.\n\n"
            f"Name: {enquiry.name}\n"
            f"Email: {enquiry.email}\n"
            f"Phone: {enquiry.phone or 'Not provided'}\n"
            f"Department: {enquiry.get_department_display()}\n"
            f"Subject: {enquiry.subject}\n\n"
            f"Message:\n{enquiry.message}\n\n"
            f"Enquiry ID: {enquiry.id}"
        )

        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient],
                fail_silently=False,
            )
            logger.info("Contact enquiry notification sent for enquiry ID %s", enquiry.id)

        except Exception:
            logger.exception(
                "Failed to send notification for contact enquiry ID %s",
                enquiry.id,
            )


class NewsletterSubscriberView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = NewsletterSubscriber.objects.all()
    serializer_class = NewsletterSubscriberSerializer

    def create(self, request, *args, **kwargs):
        email = request.data.get('email', '').strip().lower()
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

        subscriber, created = NewsletterSubscriber.objects.get_or_create(email=email)
        return Response({
            'message': 'Thank you for subscribing to our community impact newsletter!',
            'email': email
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
