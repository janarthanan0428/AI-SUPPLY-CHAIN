import os
import re

files = {
    r"e:\SMC\ai-supply-chain\templates\suppliers.html": "suppliers",
    r"e:\SMC\ai-supply-chain\templates\distribution.html": "distribution",
    r"e:\SMC\ai-supply-chain\templates\reports.html": "reports"
}

for file_path, ftype in files.items():
    if not os.path.exists(file_path):
        print(f"Skipping {file_path}")
        continue
        
    print(f"Processing {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if ftype == "suppliers":
        # View
        content = re.sub(
            r'<button class="btn btn-sm btn-outline-primary">\s*<i class="fas fa-eye"></i>\s*</button>',
            r'<button class="btn btn-sm btn-outline-primary" onclick="viewSupplier(this)">\n                                        <i class="fas fa-eye"></i>\n                                    </button>',
            content
        )
        # Edit
        content = re.sub(
            r'<button class="btn btn-sm btn-outline-warning">\s*<i class="fas fa-edit"></i>\s*</button>',
            r'<button class="btn btn-sm btn-outline-warning" onclick="editSupplier(this)">\n                                        <i class="fas fa-edit"></i>\n                                    </button>',
            content
        )
        
    elif ftype == "distribution":
        # Phone
        content = re.sub(
            r'<button class="btn btn-sm btn-outline-primary">\s*<i class="fas fa-phone"></i>\s*</button>',
            r'<button class="btn btn-sm btn-outline-primary" onclick="contactDriver(this)">\n                                        <i class="fas fa-phone"></i>\n                                    </button>',
            content
        )
        # Map
        content = re.sub(
            r'<button class="btn btn-sm btn-outline-info">\s*<i class="fas fa-map-marked-alt"></i>\s*</button>',
            r'<button class="btn btn-sm btn-outline-info" onclick="trackVehicle(this)">\n                                        <i class="fas fa-map-marked-alt"></i>\n                                    </button>',
            content
        )

    elif ftype == "reports":
        # View
        content = re.sub(
            r'<button class="btn btn-sm btn-outline-info"><i class="fas fa-eye"></i></button>',
            r'<button class="btn btn-sm btn-outline-info" onclick="viewReport(this)"><i class="fas fa-eye"></i></button>',
            content
        )

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

print("Updates complete")
