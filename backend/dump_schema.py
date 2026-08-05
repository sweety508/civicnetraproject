import os
from sqlalchemy import create_engine, MetaData

engine = create_engine('postgresql://postgres:postgre@localhost:5432/civicnetra_db')
m = MetaData()
m.reflect(bind=engine)

for table in m.tables.values():
    print(f'TABLE: {table.name}')
    for c in table.c:
        print(f'  {c.name}: {c.type} (primary_key={c.primary_key}, nullable={c.nullable})')
