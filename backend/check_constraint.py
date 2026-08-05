from sqlalchemy import create_engine, text
engine = create_engine('postgresql://postgres:postgre@localhost:5432/civicnetra_db')
with engine.connect() as conn:
    res = conn.execute(
        text("SELECT conname, pg_get_constraintdef(c.oid) FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace WHERE conname = 'chk_complaint_status';")
    )
    for row in res:
        print(row)
