from django.urls import path
from .views import HomepageDataView, DivisionDetailView, InquiryCreateView

urlpatterns = [
    path("homepage/", HomepageDataView.as_view(), name="homepage-data"),
    path("divisions/<slug:slug>/", DivisionDetailView.as_view(), name="division-detail"),
    path("inquiries/", InquiryCreateView.as_view(), name="inquiry-create"),
]