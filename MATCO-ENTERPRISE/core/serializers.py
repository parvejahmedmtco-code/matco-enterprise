from rest_framework import serializers
from .models import SiteSettings, SisterConcern, Service, Accolade, GlobalPresence, Inquiry, HeroSlide

class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = "__all__"

class ServiceSerializer(serializers.ModelSerializer):
    sister_concern_name = serializers.CharField(source="sister_concern.name", read_only=True)
    sister_concern_slug = serializers.SlugField(source="sister_concern.slug", read_only=True)

    class Meta:
        model = Service
        fields = ["id", "order", "category", "title", "description", "image", "sister_concern_name", "sister_concern_slug"]

class SisterConcernSerializer(serializers.ModelSerializer):
    services = ServiceSerializer(many=True, read_only=True)

    class Meta:
        model = SisterConcern
        fields = "__all__"

class AccoladeSerializer(serializers.ModelSerializer):
    sister_concern_name = serializers.CharField(source="sister_concern.name", read_only=True)
    sister_concern_slug = serializers.SlugField(source="sister_concern.slug", read_only=True)

    class Meta:
        model = Accolade
        fields = "__all__"

class GlobalPresenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = GlobalPresence
        fields = "__all__"

class InquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Inquiry
        fields = "__all__"

class HeroSlideSerializer(serializers.ModelSerializer):
    class Meta:
        model = HeroSlide
        fields = ["id", "order", "title", "image"]