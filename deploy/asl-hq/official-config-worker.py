# Included verbatim in the rendered operator; config payloads stay protected.
def migration(mode,fingerprint=None):
 verified(WORKER,EXTRAS['official-catalog-migration.mjs']);account=pwd.getpwnam('learnloop')
 command=[NODE,WORKER,mode,RELEASE,DATA.parent]+([fingerprint] if fingerprint else [])
 values=configured_environment();selected=json.loads((ROOT/'public-enabled.env').read_text().split('LEARNLOOP_ADMIN_OWNERS=',1)[1].strip())
 values['LEARNLOOP_ADMIN_OWNERS']=selected;values['LEARNLOOP_RELEASE_ADMIN_SHA256S']=json.dumps(ADMIN_SHAS)
 result=json.loads(run(command,env=values,user=account.pw_uid,group=account.pw_gid,cwd='/'))
 if result.get('schema')!='learnloop.official-catalog-migration/1' or result.get('mode')!=mode or result.get('newItems')!=0 or result.get('adminOwnerSha256s')!=ADMIN_SHAS or not isinstance(result.get('owners'),int) or result['owners']<1 or not re.fullmatch('[a-f0-9]{64}',result.get('afterFingerprint','')):raise ValueError('Migration proof differs')
 return result

def prepare_public_environment(record):
 verified(ENV,ENV_BASE);raw=ENV.read_bytes();values=configured_environment()
 if 'LEARNLOOP_ADMIN_OWNERS' in values:raise ValueError('Existing admin roles need separate inspection')
 if values.get('LEARNLOOP_PUBLIC_SIGNUP')!='true' or values.get('LEARNLOOP_PUBLIC_USER_LIMIT')!='250':raise ValueError('Public access baseline differs')
 invitations=json.loads(values['LEARNLOOP_GOOGLE_ACCOUNTS'])
 owners=sorted(a['ownerId'] for a in invitations if hashlib.sha256(a['ownerId'].encode()).hexdigest() in ADMIN_SHAS)
 if not 1<=len(ADMIN_SHAS)<=20 or len(set(ADMIN_SHAS))!=len(ADMIN_SHAS) or len(owners)!=len(ADMIN_SHAS) or len(set(owners))!=len(owners) or any(not re.fullmatch('[A-Za-z0-9_-]{1,100}',owner) for owner in owners) or sorted(hashlib.sha256(owner.encode()).hexdigest() for owner in owners)!=ADMIN_SHAS:raise ValueError('Selected admin mapping differs')
 # JSON-quoted env format; modify only one new server-side role key.
 content=raw+(b'' if raw.endswith(b'\n') else b'\n')+b'LEARNLOOP_ADMIN_OWNERS='+json.dumps(json.dumps(owners,separators=(',',':'))).encode()+b'\n'
 with (ROOT/'public-enabled.env').open('xb') as f:f.write(content)
 (ROOT/'public-enabled.env').chmod(0o600)
 record['publicEnvSha256']=sha(ROOT/'public-enabled.env');write_json(ROOT/'upgrade-state.json',record)

def enable_public_environment(record):
 verified(ROOT/'public-enabled.env',record['publicEnvSha256']);verified(ENV,ENV_BASE)
 base['atomic_copy'](ROOT/'public-enabled.env',ENV,ENV_BASE,0o640)
 if sha(ENV)!=record['publicEnvSha256'] or ENV.stat().st_gid!=pwd.getpwnam('learnloop').pw_gid or stat.S_IMODE(ENV.stat().st_mode)!=0o640:raise ValueError('Private admin configuration install differs')
 record['envSha256']=record['publicEnvSha256'];write_json(ROOT/'upgrade-state.json',record)
