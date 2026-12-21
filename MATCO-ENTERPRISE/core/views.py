from rest_framework.views import APIView
from rest_framework.generics import RetrieveAPIView, CreateAPIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import (
    SiteSettings,
    SisterConcern,
    Service,
    Accolade,
    GlobalPresence,
    Inquiry,
    HeroSlide,
    Partner,
)
from .serializers import (
    SiteSettingsSerializer,
    SisterConcernSerializer,
    ServiceSerializer,
    AccoladeSerializer,
    GlobalPresenceSerializer,
    InquirySerializer,
    HeroSlideSerializer,
)


class HomepageDataView(APIView):
    def get(self, request):
        settings = SiteSettings.objects.first()
        services = Service.objects.select_related("sister_concern").all()
        divisions = SisterConcern.objects.all()
        accolades = Accolade.objects.select_related("sister_concern").all()
        presence = GlobalPresence.objects.all()
        slides = HeroSlide.objects.filter(is_active=True)

        partners = [
            {
                "id": p.id,
                "name": p.name,
                "logo": request.build_absolute_uri(p.logo.url) if p.logo else None,
            }
            for p in Partner.objects.all()
        ]

        return Response({
            "settings": SiteSettingsSerializer(settings, context={"request": request}).data if settings else None,
            "metrics": {
                "founded": settings.founded_year if settings else 1988,
                "employees": settings.employee_count if settings else "225+",
                "sister_concerns_count": divisions.count(),
                "services_count": services.count(),
            },
            "slides": HeroSlideSerializer(slides, many=True, context={"request": request}).data,
            "sister_concerns": SisterConcernSerializer(divisions, many=True, context={"request": request}).data,
            "accolades": AccoladeSerializer(accolades, many=True, context={"request": request}).data,
            "global_presence": GlobalPresenceSerializer(presence, many=True, context={"request": request}).data,
            "services": ServiceSerializer(services, many=True, context={"request": request}).data,
            "partners": partners,
        })


class DivisionDetailView(RetrieveAPIView):
    queryset = SisterConcern.objects.prefetch_related("services").all()
    serializer_class = SisterConcernSerializer
    lookup_field = "slug"


class InquiryCreateView(CreateAPIView):
    queryset = Inquiry.objects.all()
    serializer_class = InquirySerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]