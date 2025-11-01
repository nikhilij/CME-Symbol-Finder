# scripts/parse_xlsx_final.py
import pandas as pd
import openpyxl
import json
import os

file_path = "data/quote-vendor-codes.xlsx"
output_path = "data/cme-products-full.json"

all_products = []

# Step 1: Load with openpyxl to get hyperlinks
wb = openpyxl.load_workbook(file_path, data_only=False)
sheet_to_hyperlinks = {}

for sheet_name in wb.sheetnames:
    ws = wb[sheet_name]
    hyperlinks = {}
    
    # Find header row
    header_row = None
    for row_idx, row in enumerate(ws.iter_rows(min_row=1, max_row=10, values_only=True), start=1):
        if row and row[0] and "CME Group Product Name" in str(row[0]):
            header_row = row_idx
            break
    if not header_row:
        continue

    name_col_idx = None
    for idx, cell in enumerate(ws[header_row]):
        if cell.value and "CME Group Product Name" in str(cell.value):
            name_col_idx = idx
            break
    if name_col_idx is None:
        continue

    # Extract name + hyperlink
    for row in ws.iter_rows(min_row=header_row + 1, values_only=False):
        name_cell = row[name_col_idx]
        name = name_cell.value
        if not name:
            continue
        name = str(name).strip()
        link = name_cell.hyperlink.target if name_cell.hyperlink else ""
        hyperlinks[name] = link

    sheet_to_hyperlinks[sheet_name] = hyperlinks

# Step 2: Load with pandas to get ALL vendor data
excel_file = pd.ExcelFile(file_path)

for sheet_name in excel_file.sheet_names:
    print(f"Parsing sheet: {sheet_name}")
    
    df = pd.read_excel(
        excel_file,
        sheet_name=sheet_name,
        skiprows=1,
        header=0,
        engine="openpyxl",
        dtype=str
    )
    
    df = df.fillna("")
    df = df.apply(lambda x: x.str.strip() if x.dtype == "object" else x)
    
    expected_cols = [
        "CME Group Product Name", "Futures/Options", "Globex", "Clearport",
        "Bloomberg", "CQG", "DTN, Inc", "Fidessa (ION)", "FIS Global",
        "ION Group", "Itiviti", "Refinitiv", "Trading Technologies", "Vela Trading Systems"
    ]
    
    for _, row in df.iterrows():
        name = row.iloc[0]
        if not name or str(name).lower() == "nan":
            continue
            
        product = {"sheet": sheet_name}
        
        # Add all vendor fields
        for i, col_name in enumerate(expected_cols):
            if i < len(df.columns):
                val = row.iloc[i]
                if val and str(val).lower() != "nan":
                    product[col_name] = val
        
        # Add REAL tradeLink from openpyxl
        hyperlinks = sheet_to_hyperlinks.get(sheet_name, {})
        product["tradeLink"] = hyperlinks.get(name, "")

        all_products.append(product)

# Save
os.makedirs("data", exist_ok=True)
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(all_products, f, indent=2, ensure_ascii=False)

print(f"\nFINAL SUCCESS: {len(all_products)} products with ALL data + REAL tradeLink")