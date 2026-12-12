def track_receipt(before,after):
 a,b=capture_snapshot(before),capture_snapshot(after)
 data=b['rows']
 return {'preservedBeforeFingerprint':hashlib.sha256(canonical(a).encode()).hexdigest(),
  'afterFingerprint':hashlib.sha256(canonical(b).encode()).hexdigest(),'newItems':0,
  'owners':len(data['users']),'publicCatalogRows':len(data['public_course_catalog']),
  'subjectRows':len(data['subject_registry']),'officialRevisionRows':len(data['curated_course_revisions']),
  'adminDraftRows':len(data['curated_course_drafts']),'groupRows':len(data.get('subject_browse_groups',[])),
  'memberRows':len(data.get('subject_browse_membership',[])),'inviteRows':len(data.get('private_course_invites',[]))}


def preserved(before,after):
 a,b=capture_snapshot(before),capture_snapshot(after)
 added={'private_course_invites','subject_browse_groups','subject_browse_membership'}
 if added.intersection(a['rows']) or set(b['rows'])!=set(a['rows'])|added:raise ValueError('Unexpected personal tracks tables')
 if [obj for obj in b['schema'] if obj['name'] not in added]!=a['schema'] or any(obj['type']!='table' for obj in b['schema'] if obj['name'] in added):raise ValueError('Unexpected personal tracks schema')
 if any(b['rows'][key]!=value for key,value in a['rows'].items() if key!='subject_registry'):raise ValueError('Existing learner or catalog records changed')
 new_subjects=[{'id':key,'label':label,'active':1} for key,label in [
  ('spanish','Spanish'),('data-centers','Data Centers'),('petroleum-trade','Petroleum Trade & Inspection')]]
 if sorted(b['rows']['subject_registry'],key=lambda row:row['id'])!=sorted(a['rows']['subject_registry']+new_subjects,key=lambda row:row['id']):raise ValueError('Unexpected subject additions')
 groups={'languages':('Languages',['language','spanish']),
  'industry-engineering':('Industry & Engineering',['industry','data-centers','petroleum-trade']),
  'technology-ai':('Technology & AI',['technology'])}
 if b['rows']['private_course_invites']:raise ValueError('Migration created an invitation')
 if sorted((row['id'],row['label']) for row in b['rows']['subject_browse_groups'])!=sorted((id,label) for id,(label,_) in groups.items()):raise ValueError('Unexpected browse groups')
 if sorted((row['subject_id'],row['group_id']) for row in b['rows']['subject_browse_membership'])!=sorted((subject,id) for id,(_,subjects) in groups.items() for subject in subjects):raise ValueError('Unexpected browse membership')
 return track_receipt(before,after)


def unchanged_preservation(before,after):
 unchanged_capture(before,after)
 return track_receipt(before,after)


def tracks_worker(mode,expected=None):
 path=ROOT/'personal-tracks-migration.mjs'
 verified(path,EXTRAS[path.name]);verified(NODE,UNCHANGED[NODE]);verified(RELEASE/'SHA256SUMS',SUMS)
 for entry in (RELEASE/'SHA256SUMS').read_text().splitlines():
  digest,name=entry.split('  ',1);verified(RELEASE/name,digest)
 user=pwd.getpwnam('learnloop')
 args=[str(NODE),'--input-type=module','-',mode,str(RELEASE),str(DATA.parent)]
 if expected:args.append(expected)
 result=subprocess.run(args,input=path.read_bytes(),user=user.pw_uid,group=user.pw_gid,extra_groups=[],
  env={'PATH':'/usr/bin:/bin','LANG':'C.UTF-8'},cwd='/',capture_output=True,timeout=180)
 if result.returncode:raise RuntimeError('LearnLoop schema worker refused')
 proof=json.loads(result.stdout)
 if proof.get('schema')!='learnloop.personal-tracks-migration/1' or proof.get('mode')!=mode or proof.get('newItems')!=0 or proof.get('groupRows')!=3 or proof.get('memberRows')!=6 or proof.get('inviteRows')!=0:raise ValueError('Unexpected migration proof')
 if any(not re.fullmatch('[0-9a-f]{64}',proof.get(key,'')) for key in ('beforeFingerprint','afterFingerprint')) or (expected and proof['beforeFingerprint']!=expected):raise ValueError('Migration fingerprint differs')
 return proof


def confirm_attested_data(capture_name,retrieved,expected_sha):
 # Capture through the admitted data-owner adapter. Never open the live database as root.
 if state('learnloop.service')!='inactive':raise ValueError('LearnLoop must remain stopped for attestation')
 check_boot('disabled');assert_no_data_handles();verified(retrieved,expected_sha)
 dest=ROOT/capture_name
 if dest.exists():raise ValueError('An attestation capture already exists; inspect before retry')
 backup_context()['capture'](dest)
 assert_no_data_handles();verified(retrieved,expected_sha)
 unchanged_capture(retrieved,protected(dest/'checkpoint/learnloop.sqlite'))
 if state('learnloop.service')!='inactive':raise ValueError('LearnLoop state changed during attestation')
 check_boot('disabled')
