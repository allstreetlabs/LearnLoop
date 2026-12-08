# Included verbatim in the rendered attended operator. Closed captures only.
def canonical(value):return json.dumps(value,sort_keys=True,separators=(',',':'),ensure_ascii=False)

def capture_snapshot(path):
 with closing(sqlite3.connect(pathlib.Path(path).as_uri()+'?mode=ro&immutable=1',uri=True)) as db:
  if db.execute('PRAGMA user_version').fetchone()!=(2,) or db.execute('PRAGMA integrity_check').fetchall()!=[('ok',)] or db.execute('PRAGMA foreign_key_check').fetchall():raise ValueError('Invalid closed checkpoint')
  schema=[dict(zip(['type','name','tbl_name','sql'],r)) for r in db.execute("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT GLOB 'sqlite_*' ORDER BY type,name")]
  data={}
  for obj in schema:
   if obj['type']!='table':continue
   name=obj['name'];q='"'+name.replace('"','""')+'"';columns=list(db.execute('PRAGMA table_info('+q+')'))
   if not any(c[5] for c in columns):raise ValueError('Unkeyed table needs review')
   names=[c[1] for c in columns]
   data[name]=sorted([dict(zip(names,row)) for row in db.execute('SELECT * FROM '+q)],key=lambda r:canonical(r).encode('utf-8'))
 return {'schema':schema,'rows':data}

def unchanged_capture(before,after):
 if capture_snapshot(before)!=capture_snapshot(after):raise ValueError('Stopped source changed after final capture')

def preserved(before,after):
 a,b=capture_snapshot(before),capture_snapshot(after);new={'curated_course_drafts','curated_course_revisions'}
 if new.intersection(a['rows']) or set(b['rows'])!=set(a['rows'])|new:raise ValueError('Unexpected additive migration scope')
 for name,old in a['rows'].items():
  if b['rows'][name]!=old:raise ValueError('Prior learner or catalog rows changed')
 for obj in a['schema']:
  if obj not in b['schema']:raise ValueError('Prior schema changed')
 for obj in b['schema']:
  if obj not in a['schema'] and (obj['type']!='table' or obj['name'] not in new):raise ValueError('Unexpected new schema object')
 catalog=b['rows']['public_course_catalog'];revisions=b['rows']['curated_course_revisions']
 if b['rows']['curated_course_drafts'] or len(revisions)!=len(catalog) or not catalog:raise ValueError('Initial official records differ')
 for row in catalog:
  matching=[r for r in revisions if r['course_id']==row['id'] and r['version']==row['version']]
  if len(matching)!=1 or matching[0]['actor_id']!='system':raise ValueError('Official publication lineage differs')
 return {'preservedBeforeFingerprint':hashlib.sha256(canonical(a).encode()).hexdigest(),'afterFingerprint':hashlib.sha256(canonical(b).encode()).hexdigest(),'newItems':0,'owners':len(a['rows']['users']),'publicCatalogRows':len(catalog),'subjectRows':len(a['rows']['subject_registry']),'officialRevisionRows':len(revisions),'adminDraftRows':0}

def assert_no_data_handles():
 tool=pathlib.Path('/usr/bin/fuser');protected(tool)
 if not tool.is_file() or not os.access(tool,os.X_OK):raise ValueError('Missing exact handle probe')
 paths=[str(p) for p in [DATA,pathlib.Path(str(DATA)+'-wal'),pathlib.Path(str(DATA)+'-shm')] if p.exists()]
 if any(not pathlib.Path(p).is_absolute() for p in paths):raise ValueError('Handle paths must be absolute')
 result=subprocess.run([str(tool),*paths],capture_output=True,timeout=15)
 if not paths or result.returncode!=1 or result.stdout.strip() or result.stderr.strip():raise ValueError('Unexpected live data handles or handle probe failure')
