from django.contrib import admin
from django.utils.html import format_html
from unfold.admin import ModelAdmin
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

admin.site.site_header = "MATCO ENTERPRISE Admin"
admin.site.site_title = "MATCO ENTERPRISE Portal"


@admin.register(SiteSettings)
class SiteSettingsAdmin(ModelAdmin):
    list_display = ("hero_title", "founded_year", "employee_count", "contact_email")


@admin.register(SisterConcern)
class SisterConcernAdmin(ModelAdmin):
    list_display = ("name", "order", "industry", "slug")
    list_editable = ("order",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Service)
class ServiceAdmin(ModelAdmin):
    list_display = ("title", "order", "category", "sister_concern")
    list_editable = ("order",)
    list_filter = ("category", "sister_concern")


@admin.register(Accolade)
class AccoladeAdmin(ModelAdmin):
    list_display = ("title", "order", "award_type", "sister_concern")
    list_editable = ("order",)


@admin.register(GlobalPresence)
class GlobalPresenceAdmin(ModelAdmin):
    list_display = ("country_name", "country_code", "address", "active_sectors")


@admin.register(Inquiry)
class InquiryAdmin(ModelAdmin):
    list_display = ("full_name", "inquiry_type", "email", "phone", "created_at", "is_resolved")
    list_filter = ("inquiry_type", "is_resolved", "created_at")
    list_editable = ("is_resolved",)
    search_fields = ("full_name", "email", "company_or_trade")


@admin.register(HeroSlide)
class HeroSlideAdmin(ModelAdmin):
    list_display = ["title", "order", "is_active"]
    list_editable = ["order", "is_active"]


@admin.register(Partner)
class PartnerAdmin(ModelAdmin):
    list_display = ("logo_preview", "name", "order")
    list_display_links = ("logo_preview", "name")
    list_editable = ("order",)

    def logo_preview(self, obj):
        if obj.logo:
            return format_html(
                '<img src="{}" style="height: 36px; width: auto; object-fit: contain; background: #fff; padding: 3px; border-radius: 4px;" />',
                obj.logo.url,
            )
        return "—"

    logo_preview.short_description = "Logo"