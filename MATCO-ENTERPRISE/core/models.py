from django.db import models

class SiteSettings(models.Model):
    hero_title = models.CharField(max_length=255, default="Welcome to Matco Enterprise")
    hero_subtitle = models.TextField()
    hero_image = models.ImageField(upload_to="site/", blank=True, null=True)
    founded_year = models.IntegerField(default=1988)
    employee_count = models.CharField(max_length=50, default="225+")
    office_address = models.TextField()
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=50)

    class Meta:
        verbose_name_plural = "Site Settings"

    def __str__(self):
        return self.hero_title

class SisterConcern(models.Model):
    order = models.PositiveIntegerField(default=1)
    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    industry = models.CharField(max_length=100)
    short_description = models.TextField()
    full_content = models.TextField()
    logo = models.ImageField(upload_to="divisions/logos/", blank=True, null=True)
    banner_image = models.ImageField(upload_to="divisions/banners/", blank=True, null=True)
    website_url = models.URLField(blank=True, null=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.name

class Accolade(models.Model):
    TYPE_CHOICES = [("Medal", "Medal"), ("Certificate", "Certificate")]
    order = models.PositiveIntegerField(default=1)
    award_type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255)
    description = models.TextField()
    sister_concern = models.ForeignKey(SisterConcern, on_delete=models.SET_NULL, null=True, blank=True)
    certificate_image = models.ImageField(upload_to="accolades/", blank=True, null=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.title

class GlobalPresence(models.Model):
    country_name = models.CharField(max_length=100)
    country_code = models.CharField(max_length=10)
    latitude = models.FloatField()
    longitude = models.FloatField()
    active_sectors = models.CharField(max_length=255)
    image = models.ImageField(upload_to="global_presence/", blank=True, null=True)
    address = models.TextField(blank=True, default="")
    google_map_url = models.URLField(max_length=500, blank=True, null=True)

    def __str__(self):
        return self.country_name

class Inquiry(models.Model):
    INQUIRY_TYPES = [
        ("general", "General Contact"),
        ("hire_worker", "Hire Workers"),
        ("find_work", "Find Work"),
    ]
    inquiry_type = models.CharField(max_length=20, choices=INQUIRY_TYPES, default="general")
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=50, blank=True)
    company_or_trade = models.CharField(max_length=200, blank=True)
    message = models.TextField()
    cv_file = models.FileField(upload_to="resumes/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"[{self.get_inquiry_type_display()}] {self.full_name}"

class HeroSlide(models.Model):
    order = models.PositiveIntegerField(default=1)
    title = models.CharField(max_length=200, blank=True, help_text="Optional caption on slide")
    image = models.ImageField(upload_to="hero_slides/")
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return self.title or f"Slide {self.order}"

class Service(models.Model):
    order = models.PositiveIntegerField(default=1)
    category = models.CharField(max_length=100)
    title = models.CharField(max_length=200)
    description = models.TextField()
    image = models.ImageField(upload_to="services/", blank=True, null=True)
    sister_concern = models.ForeignKey(
        SisterConcern, on_delete=models.CASCADE, related_name="services"
    )

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"{self.title} ({self.category})"

class Partner(models.Model):
    name = models.CharField(max_length=150)
    logo = models.ImageField(upload_to="partners/")
    order = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name