import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "matco_enterprise.settings")
django.setup()

from core.models import SiteSettings, SisterConcern, Service, Accolade, GlobalPresence

# 1. Site Settings
SiteSettings.objects.get_or_create(
    hero_title="Welcome to Matco Enterprise",
    defaults={
        "hero_subtitle": "No matter the project type, our deep-set culture of total client commitment inspires visionary master planning, award-winning engineering excellence, and highly efficient project management delivery.",
        "founded_year": 1988,
        "employee_count": "225+",
        "office_address": "Dhaka, Bangladesh",
        "contact_email": "info@matcoenterprise.com",
        "contact_phone": "+880 2-0000000",
    },
)

# 2. 9 Sister Concerns
divisions_data = [
    (1, "Matco Enterprise", "matco-enterprise", "Recruitment", "Skilled, Semi-Skilled & Unskilled Manpower Export worldwide."),
    (2, "Matco Construction", "matco-construction", "Infrastructure", "Bridge, Road, and River Bank Construction."),
    (3, "Matco Shipping Lines", "matco-shipping-lines", "Marine", "Cargo Shipping and Inland Shipping operations."),
    (4, "Matco Ship Builders", "matco-ship-builders", "Marine", "Construction and Repair of Ships in Dockyard Facilities."),
    (5, "Matco Travels And Tours", "matco-travels-and-tours", "Travel", "Air Ticket Reservation to any country."),
    (6, "Matco Fisheries", "matco-fisheries", "Food & Agriculture", "Trading and Distribution of Fresh and Frozen Seafood Products."),
    (7, "Matco Dairy Farm", "matco-dairy-farm", "Food & Agriculture", "Trading and Distribution of Meat and Dairy Products."),
    (8, "Matco Training Institute", "matco-training-institute", "Education", "Providing Various Technical and Non-Technical Training Courses."),
    (9, "Techno Real Estate & Logic Matco", "techno-logic-matco", "Property & Technology", "Real estate development and enterprise IT solutions."),
]

div_objs = {}
for order, name, slug, industry, desc in divisions_data:
    obj, _ = SisterConcern.objects.get_or_create(
        slug=slug,
        defaults={
            "order": order,
            "name": name,
            "industry": industry,
            "short_description": desc,
            "full_content": f"{name} is a flagship division of MATCO ENTERPRISE specializing in {industry}. {desc}",
        },
    )
    div_objs[slug] = obj

# 3. 8 Services
services_data = [
    (1, "Recruitment", "Manpower", "Skilled, Semi-Skilled & Unskilled Manpower Export in different countries around the world.", "matco-enterprise"),
    (2, "Infrastructure", "Construction", "Bridge, Road, and River Bank Construction.", "matco-construction"),
    (3, "Marine", "Shipping", "Cargo Shipping and Inland Shipping.", "matco-shipping-lines"),
    (4, "Marine", "Ship Dockyard", "Construction and Repair of Ships in Dockyard Facilities.", "matco-ship-builders"),
    (5, "Travel", "Air Ticketing", "Air Ticket Reservation to any country.", "matco-travels-and-tours"),
    (6, "Food & Agriculture", "Fish Trade", "Trading and Distribution of Fresh and Frozen Seafood Products.", "matco-fisheries"),
    (7, "Food & Agriculture", "Meat & Milk Trade", "Trading and Distribution of Meat and Dairy Products.", "matco-dairy-farm"),
    (8, "Education", "Training", "Providing Various Technical and Non-Technical Training Courses.", "matco-training-institute"),
]

for order, cat, title, desc, div_slug in services_data:
    Service.objects.get_or_create(
        title=title,
        defaults={
            "order": order,
            "category": cat,
            "description": desc,
            "sister_concern": div_objs[div_slug],
        },
    )

# 4. 3 Accolades
accolades_data = [
    (1, "Medal", "Malaysian Airlines Highest Seller (1992–1996)", "Highest seller in the years 1992, 1993, 1994, 1995, and 1996 in Malaysian Airlines and achieved Medal.", "matco-travels-and-tours"),
    (2, "Certificate", "Prime Minister Office Recognition", "Received Certificate from Prime Minister office for skill development works.", "matco-construction"),
    (3, "Certificate", "Ashrayan Project Completion Certificate", "Ashrayan Project completion received Certificate at Bhashanchar, Noakhali, Bangladesh.", "matco-construction"),
]

for order, a_type, title, desc, div_slug in accolades_data:
    Accolade.objects.get_or_create(
        title=title,
        defaults={
            "order": order,
            "award_type": a_type,
            "description": desc,
            "sister_concern": div_objs[div_slug],
        },
    )

# 5. Global Presence
countries = [
    ("Bangladesh", "BD", 23.6850, 90.3563, "Headquarters, Construction, Marine, Agro, Training"),
    ("Malaysia", "MY", 4.2105, 101.9758, "Manpower Recruitment, Air Ticketing"),
    ("Saudi Arabia", "SA", 23.8859, 45.0792, "Skilled & Semi-Skilled Manpower Export"),
    ("United Arab Emirates", "AE", 23.4241, 53.8478, "Manpower Supply, Trade & Aviation"),
]

for name, code, lat, lng, sectors in countries:
    GlobalPresence.objects.get_or_create(
        country_code=code,
        defaults={
            "country_name": name,
            "latitude": lat,
            "longitude": lng,
            "active_sectors": sectors,
        },
    )

print("MATCO ENTERPRISE data successfully populated!")