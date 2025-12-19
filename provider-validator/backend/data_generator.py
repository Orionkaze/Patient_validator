import csv
import random
import uuid
from faker import Faker

fake = Faker()

SPECIALTIES = [
    "Cardiology", "Dermatology", "Family Medicine", "Internal Medicine", 
    "Neurology", "Orthopedics", "Pediatrics", "Psychiatry", "Radiology", "Surgery"
]

def generate_dirty_data(num_records=200, output_file="providers_dirty.csv"):
    headers = ["provider_id", "full_name", "specialty", "address", "phone", "npi", "state", "license_number"]
    
    with open(output_file, mode="w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(headers)
        
        for _ in range(num_records):
            # Base valid data
            pid = str(uuid.uuid4())[:8]
            full_name = fake.name()
            if random.random() < 0.8:
                 full_name = "Dr. " + full_name
            
            specialty = random.choice(SPECIALTIES)
            address = fake.address().replace("\n", ", ")
            phone = fake.phone_number()
            npi = str(fake.random_number(digits=10, fix_len=True))
            state = fake.state_abbr()
            license_num = f"{state}-{fake.random_number(digits=6)}"

            # INJECT DATA QUALITY ISSUES
            
            # 1. 25% Outdated/Bad Phone Format
            if random.random() < 0.25:
                phone = phone.replace("-", "").replace("(", "").replace(")", "") # stripping formatting often makes it "raw/bad"
                if random.random() < 0.5:
                    phone = phone[:7] # Truncated
            
            # 2. 20% Incorrect Addresses (Simulating old office locations)
            if random.random() < 0.20:
                address = "PO BOX " + str(random.randint(100, 9999)) # PO Boxes often rejected for specific types of providers
            
            # 3. 10% Missing Specialties
            if random.random() < 0.10:
                specialty = "" 

            # 4. 5% Mismatched NPI (too short)
            if random.random() < 0.05:
                npi = str(fake.random_number(digits=9, fix_len=True))

            writer.writerow([pid, full_name, specialty, address, phone, npi, state, license_num])
    
    print(f"Generated {num_records} records in {output_file}")

if __name__ == "__main__":
    generate_dirty_data()
