# Recipe Finder Backend

This is the backend server for the Recipe Finder app. It connects to MySQL and provides data to frontend.

## How to Run Backend

**Make sure to set up the database in MySQL Workbench first before setting up the backend. Refer to the `README.md` file inside `database/` folder for instructions**.  

Once database is set up, follow these steps in terminal inside `backend/` folder:

### 1. Create Virtual Environment

```
python -m venv venv
```

### 2. Activate Virtual Environment

Windows:
```
.\venv\Scripts\Activate
```
Mac/Linux:
```
source venv/bin/activate
```

Make sure `(venv)` appears at start of terminal line.

### 3. Install Packages

```
pip install -r requirements.txt
```

### 4. Create .env File

Create file named `.env` inside `backend/` folder with the following:
```
DB_HOST=gateway01.us-west-2.prod.aws.tidbcloud.com
DB_USER=jnjygAsoHfCp2PF.root
DB_PASSWORD=tidb_password
DB_NAME=recipe_finder
DB_PORT=4000
```
Replace `tidb_password` with actual TiDB password.

For photo scanning, add `OPENROUTER_API_KEY` to this same backend `.env` file. Apply `database/scan_schema.sql` once after the pantry tables are created.

### 5. Start Backend Server

```
python app.py
```

## API Endpoints

Once server is running on http://localhost:5000, test these URLs in browser:
- **Browse Recipes:** `GET http://localhost:5000/api/recipes?limit=6&offset=0`
- **Search and Filter Recipes:** `GET http://localhost:5000/api/recipes?q=chicken&tag=breakfast&limit=6&offset=0`
- Repeat `tag` to apply multiple filters. Both requests return `{"recipes": [...], "total": N}`. The total counts all matches before pagination.
- **Get Recipe Information by ID:** `GET http://localhost:5000/api/recipes/<id>`
