import json
import re
from datetime import date, timedelta
from pathlib import Path


FAMILIES = [
    {
        "category": "Smartphones",
        "code": "PHN",
        "type": "Smartphone",
        "brands": [
            "Samsung", "Apple", "Google", "OnePlus", "Xiaomi", "Motorola",
            "Nothing", "OPPO", "vivo", "Sony", "realme", "Nokia",
        ],
        "sizes": ["6.1-inch OLED display", "6.4-inch AMOLED display", "6.7-inch OLED display"],
        "colors": ["Graphite", "Silver", "Blue", "Green", "Black", "Violet"],
        "feature_sets": [
            ["5G connectivity", "optical image stabilization", "fast charging"],
            ["OLED display", "dual-camera system", "all-day battery"],
            ["120 Hz refresh rate", "stereo speakers", "NFC payments"],
            ["night photography mode", "IP-rated protection", "USB-C charging"],
        ],
        "price_start": 17999,
        "price_step": 4500,
        "description": "A pocket-ready phone for streaming, photography, and everyday communication",
    },
    {
        "category": "Tablets",
        "code": "TAB",
        "type": "Tablet",
        "brands": ["Apple", "Samsung", "Lenovo", "Xiaomi", "OnePlus", "Microsoft", "Amazon", "Huawei", "Nokia", "Honor"],
        "sizes": ["10.1-inch display", "10.9-inch display", "11.5-inch display"],
        "colors": ["Space Gray", "Silver", "Blue", "Starlight", "Graphite"],
        "feature_sets": [
            ["multi-window productivity", "quad speakers", "USB-C charging"],
            ["stylus support", "high-resolution display", "Wi-Fi 6"],
            ["parental controls", "all-day battery", "expandable storage"],
            ["keyboard accessory support", "video-call camera", "fast charging"],
        ],
        "price_start": 14999,
        "price_step": 3500,
        "description": "A versatile tablet for reading, video calls, learning, and light productivity",
    },
    {
        "category": "Laptops",
        "code": "LAP",
        "type": "Laptop",
        "brands": ["Dell", "HP", "Lenovo", "Apple", "ASUS", "Acer", "Microsoft", "MSI", "Samsung", "LG", "Huawei", "Honor"],
        "sizes": ["13.3-inch display", "14-inch display", "15.6-inch display", "16-inch display"],
        "colors": ["Silver", "Graphite", "Midnight", "Blue", "Platinum"],
        "feature_sets": [
            ["16 GB memory", "512 GB SSD", "Wi-Fi 6E"],
            ["backlit keyboard", "1080p webcam", "USB-C power delivery"],
            ["integrated graphics", "fingerprint reader", "fast SSD storage"],
            ["high-refresh display", "stereo speakers", "all-day battery"],
        ],
        "price_start": 42999,
        "price_step": 6500,
        "description": "A dependable notebook computer suited to work, study, and everyday multitasking",
    },
    {
        "category": "Monitors",
        "code": "MON",
        "type": "Monitor",
        "brands": ["LG", "Samsung", "Dell", "BenQ", "ASUS", "Acer", "ViewSonic", "Philips", "AOC", "Lenovo"],
        "sizes": ["24-inch IPS panel", "27-inch IPS panel", "32-inch VA panel"],
        "colors": ["Matte Black", "White", "Silver"],
        "feature_sets": [
            ["QHD resolution", "height-adjustable stand", "low-blue-light mode"],
            ["4K resolution", "adaptive sync", "flicker-free viewing"],
            ["100 Hz refresh rate", "HDMI and DisplayPort", "VESA mount compatible"],
            ["wide color gamut", "built-in speakers", "anti-glare coating"],
        ],
        "price_start": 8499,
        "price_step": 4500,
        "description": "A clear, comfortable external display for home offices, creative tasks, and entertainment",
    },
    {
        "category": "Televisions",
        "code": "TV",
        "type": "Smart Television",
        "brands": ["Samsung", "LG", "Sony", "TCL", "Hisense", "Xiaomi", "Panasonic", "Philips", "Toshiba", "Vu"],
        "sizes": ["43-inch screen", "50-inch screen", "55-inch screen", "65-inch screen"],
        "colors": ["Black", "Graphite", "Titanium"],
        "feature_sets": [
            ["4K UHD resolution", "HDR support", "voice remote"],
            ["Google TV interface", "Dolby Audio", "dual-band Wi-Fi"],
            ["120 Hz motion processing", "multiple HDMI ports", "screen mirroring"],
            ["QLED color", "streaming apps", "Bluetooth audio output"],
        ],
        "price_start": 24999,
        "price_step": 9000,
        "description": "A connected television for films, live programming, games, and streaming services",
    },
    {
        "category": "Headphones",
        "code": "AUD",
        "type": "Wireless Headphones",
        "brands": ["Sony", "Bose", "JBL", "Sennheiser", "Audio-Technica", "Anker", "Skullcandy", "Beats", "Nothing", "boAt"],
        "sizes": ["Over-ear fit", "On-ear fit", "Foldable over-ear fit"],
        "colors": ["Black", "White", "Navy", "Sand", "Red"],
        "feature_sets": [
            ["active noise cancellation", "Bluetooth multipoint", "30-hour battery"],
            ["spatial audio mode", "fold-flat hinges", "USB-C charging"],
            ["ambient listening mode", "built-in microphone", "quick-charge support"],
            ["high-resolution audio", "soft memory-foam cushions", "travel case included"],
        ],
        "price_start": 2499,
        "price_step": 2200,
        "description": "Comfortable wireless listening for commutes, calls, focused work, and music",
    },
    {
        "category": "Speakers",
        "code": "SPK",
        "type": "Bluetooth Speaker",
        "brands": ["JBL", "Bose", "Sony", "Marshall", "Anker", "boAt", "Ultimate Ears", "Tribit"],
        "sizes": ["Compact 12 cm body", "Portable 18 cm body", "Room-filling 25 cm body"],
        "colors": ["Black", "Blue", "Red", "Forest Green", "Cream"],
        "feature_sets": [
            ["Bluetooth 5.3", "12-hour playback", "USB-C charging"],
            ["stereo pairing", "water-resistant enclosure", "built-in microphone"],
            ["360-degree sound", "bass enhancement", "carry strap included"],
            ["multi-device pairing", "voice assistant support", "portable design"],
        ],
        "price_start": 1999,
        "price_step": 1600,
        "description": "A portable speaker for clear everyday audio at home, outdoors, or on the move",
    },
    {
        "category": "Cameras",
        "code": "CAM",
        "type": "Digital Camera",
        "brands": ["Canon", "Nikon", "Sony", "Fujifilm", "Panasonic", "OM System", "GoPro", "DJI"],
        "sizes": ["Compact 128 × 74 mm body", "Mirrorless 132 × 91 mm body", "Action camera 72 × 55 mm body"],
        "colors": ["Black", "Silver", "Charcoal"],
        "feature_sets": [
            ["24 MP sensor", "4K video recording", "Wi-Fi image transfer"],
            ["in-body image stabilization", "eye-detection autofocus", "USB-C charging"],
            ["weather-sealed body", "touchscreen controls", "interchangeable lens mount"],
            ["wide-angle lens", "slow-motion video", "rugged travel housing"],
        ],
        "price_start": 33999,
        "price_step": 12000,
        "description": "A digital camera for capturing travel, family moments, and creative video projects",
    },
    {
        "category": "Kitchen Appliances",
        "code": "KIT",
        "type": "Kitchen Appliance",
        "brands": ["Philips", "Panasonic", "LG", "Samsung", "Bosch", "Prestige", "Havells", "Morphy Richards", "IFB", "Whirlpool", "Crompton", "Bajaj"],
        "sizes": ["3.5 L cooking capacity", "5 L cooking capacity", "25 L countertop capacity", "1.5 L jug capacity"],
        "colors": ["Black", "Stainless Steel", "White", "Red", "Graphite"],
        "feature_sets": [
            ["digital presets", "timer with auto shut-off", "easy-clean interior"],
            ["energy-efficient motor", "variable temperature control", "removable accessories"],
            ["child-lock controls", "multiple cooking modes", "overheat protection"],
            ["dishwasher-safe parts", "quiet operation", "one-touch controls"],
        ],
        "price_start": 4999,
        "price_step": 2500,
        "description": "A practical countertop appliance designed to simplify daily food preparation",
    },
    {
        "category": "Laundry Appliances",
        "code": "LAU",
        "type": "Laundry Appliance",
        "brands": ["LG", "Samsung", "Whirlpool", "IFB", "Bosch", "Haier", "Panasonic", "Godrej"],
        "sizes": ["7 kg wash capacity", "8 kg wash capacity", "9 kg wash capacity"],
        "colors": ["White", "Silver", "Graphite", "Inox"],
        "feature_sets": [
            ["inverter motor", "quick wash cycle", "child safety lock"],
            ["steam-assisted cycle", "load-sensing water control", "delay start"],
            ["multiple fabric programs", "low-noise operation", "digital display"],
            ["auto tub clean", "energy-saving mode", "stainless steel drum"],
        ],
        "price_start": 21999,
        "price_step": 5000,
        "description": "A reliable laundry appliance with flexible wash programs for everyday household loads",
    },
    {
        "category": "Climate Appliances",
        "code": "CLI",
        "type": "Climate Appliance",
        "brands": ["Daikin", "LG", "Samsung", "Voltas", "Blue Star", "Carrier", "Panasonic", "Hitachi"],
        "sizes": ["1.0-ton cooling capacity", "1.5-ton cooling capacity", "2.0-ton cooling capacity"],
        "colors": ["White", "Ivory", "Silver"],
        "feature_sets": [
            ["inverter compressor", "programmable timer", "sleep mode"],
            ["multi-stage air filtration", "auto-restart", "low-noise operation"],
            ["eco operating mode", "remote temperature sensing", "self-clean function"],
            ["high-density filter", "dehumidification mode", "wide-angle airflow"],
        ],
        "price_start": 28999,
        "price_step": 7500,
        "description": "A home climate unit with adjustable comfort settings and energy-conscious operation",
    },
    {
        "category": "Personal Care",
        "code": "CARE",
        "type": "Personal Care Device",
        "brands": ["Philips", "Braun", "Panasonic", "Havells", "Dyson", "Remington", "Beurer", "Crompton"],
        "sizes": ["Compact 18 cm travel body", "Standard 24 cm body", "Cordless handheld body"],
        "colors": ["Black", "White", "Rose Gold", "Blue", "Violet"],
        "feature_sets": [
            ["three heat settings", "overheat protection", "detachable filter"],
            ["cordless operation", "USB-C charging", "travel lock"],
            ["precision temperature control", "ceramic-coated surface", "auto shut-off"],
            ["washable attachments", "quiet motor", "ergonomic grip"],
        ],
        "price_start": 1299,
        "price_step": 1000,
        "description": "A convenient electronic care device for everyday grooming and personal routines",
    },
    {
        "category": "Networking & Smart Home",
        "code": "NET",
        "type": "Networking Device",
        "brands": ["TP-Link", "Netgear", "ASUS", "D-Link", "Eero", "Google", "Ubiquiti", "Tenda"],
        "sizes": ["Compact 10 cm desktop unit", "Wall-plug form factor", "Two-node mesh kit"],
        "colors": ["White", "Black", "Matte White"],
        "feature_sets": [
            ["dual-band Wi-Fi 6", "WPA3 security", "app-based setup"],
            ["mesh-network roaming", "guest network controls", "parental scheduling"],
            ["gigabit Ethernet ports", "smart home hub support", "automatic firmware updates"],
            ["voice assistant integration", "device access controls", "low-power standby"],
        ],
        "price_start": 1999,
        "price_step": 1400,
        "description": "A connected-home networking product for stable wireless coverage and easier device management",
    },
]


def sql_string(value):
    return "'" + str(value).replace("'", "''") + "'"


def build_catalog():
    catalog = []
    for family_index, family in enumerate(FAMILIES):
        for index, brand in enumerate(family["brands"]):
            name = f'{brand} {family["type"]} {index + 1:02d}'
            size = family["sizes"][index % len(family["sizes"])]
            color = family["colors"][(index * 2) % len(family["colors"])]
            features = family["feature_sets"][index % len(family["feature_sets"])]
            catalog.append({
                "name": name,
                "brand": brand,
                "model": f'SSPH-{family["code"]}-{index + 1:03d}',
                "price": family["price_start"] + family["price_step"] * index,
                "category": family["category"],
                "specifications": {
                    "size": size,
                    "color": color,
                    "features": features,
                },
                "description": (
                    f'{family["description"]}, featuring {features[0].lower()} '
                    f'and {features[1].lower()} in a {size} design.'
                ),
                "releaseDate": (date(2025, 1, 1) + timedelta(days=family_index * 23 + index * 17)).isoformat(),
                "productAvailable": True,
                "stockQuantity": 8 + ((family_index * 7 + index * 5) % 38),
            })
    return catalog


def write_seed_sql(catalog, path):
    columns = (
        "name, model, specifications, description, brand, price, category, "
        "release_date, product_available, stock_quantity, image_name, image_type, image_date"
    )
    rows = []
    for product in catalog:
        specifications = json.dumps(product["specifications"], ensure_ascii=False, separators=(",", ":"))
        row = [
            sql_string(product["name"]),
            sql_string(product["model"]),
            "JSON " + sql_string(specifications),
            sql_string(product["description"]),
            sql_string(product["brand"]),
            f'{product["price"]:.2f}',
            sql_string(product["category"]),
            sql_string(product["releaseDate"]),
            "TRUE" if product["productAvailable"] else "FALSE",
            str(product["stockQuantity"]),
            "NULL",
            "NULL",
            "NULL",
        ]
        rows.append("    (" + ", ".join(row) + ")")
    path.write_text(
        f"INSERT INTO product ({columns}) VALUES\n" + ",\n".join(rows) + ";\n",
        encoding="utf-8",
    )


def main():
    backend_dir = Path(__file__).resolve().parents[1]
    resources = backend_dir / "src" / "main" / "resources"
    catalog = build_catalog()
    required = {"name", "brand", "model", "price", "specifications", "description"}
    required_specifications = {"size", "color", "features"}
    unrelated = re.compile(r"\b(?:cars?|automobiles?|vehicles?)\b", re.IGNORECASE)
    if len(catalog) <= 100 or any(not required.issubset(item) for item in catalog):
        raise ValueError("Catalog must contain more than 100 complete product entries")
    if any(
        not required_specifications.issubset(item["specifications"])
        or not item["specifications"]["features"]
        for item in catalog
    ):
        raise ValueError("Every product must include size, color, and feature specifications")
    if any(
        unrelated.search(f'{item["name"]} {item["category"]} {item["description"]}')
        for item in catalog
    ):
        raise ValueError("The electronics catalog cannot contain unrelated vehicle listings")

    (resources / "products.json").write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    write_seed_sql(catalog, resources / "data1.sql")
    print(f"Generated {len(catalog)} ShopSphere products and the H2 seed SQL.")


if __name__ == "__main__":
    main()
