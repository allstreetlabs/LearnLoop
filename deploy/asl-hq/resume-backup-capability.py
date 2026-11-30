#!/usr/bin/env python3
"""Hash-pinned continuation of the exact contained November30 deployment."""
import argparse,hashlib,json,os,pathlib,re,socket,stat,sys,time

ROOT=pathlib.Path('/var/backups/learnloop/deploy-20261130T185319Z')
BASE_OPERATOR_SHA='46f59aa0988683c933651126857a6bf72788821a784f62c617b780c35b335bcb'
UNIT_SHA='7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25'
OLD_DROPIN_SHA='8c2f2d55c22a2bbc65df2d928133a5136e1f17f21f4aca9c9afdfd3fecdf5504'
APPEND=b'# Retain UID-switch permission for the data-owner capture; keep NoNewPrivileges.\nAmbientCapabilities=CAP_SETUID\n'
MARKER='backup-capability-resume.json'


def load_base():
    if os.geteuid()!=0 or socket.gethostname().split('.')[0]!='asl-hq':raise ValueError('Expected root on HQ')
    path=ROOT/'install-pilot-v3.py'
    for entry in (path,*path.parents):
        info=entry.stat()
        if entry.resolve(strict=True)!=entry or info.st_uid or info.st_mode&0o022:raise ValueError('Untrusted original operator')
    data=path.read_bytes()
    if len(data)>65536 or hashlib.sha256(data).hexdigest()!=BASE_OPERATOR_SHA:raise ValueError('Original operator changed')
    n={'__name__':'learnloop_reviewed_original','__file__':str(path)}
    exec(compile(data,str(path),'exec'),n)
    return n


def correction(n):
    original=(n['ROOT']/'learnloop.conf').read_bytes()
    if hashlib.sha256(original).hexdigest()!=OLD_DROPIN_SHA:raise ValueError('Original reviewed drop-in changed')
    data=original+APPEND
    return data,hashlib.sha256(data).hexdigest()


def show(n,unit,key):
    return n['run'](['systemctl','show',unit,'-p',key,'--value']).decode().strip()


def preflight(n):
    root=n['ROOT']
    # These exclusive checkpoints block both blind retry and accidental reimport.
    for name in [MARKER,'deployment-result.json','publication-progress.json','public-route-receipt.json','recovery-export.enc','retrieved-from-b2','.restic-retrieval-password']:
        if os.path.lexists(root/name):raise ValueError('Deployment already advanced; inspect before retry')
    n['verified'](n['CADDY'],n['CADDY_BASE'])
    n['verified'](n['HELPER'],n['HELPER_BASE'])
    n['verified'](root/'backup-helper.before',n['HELPER_BASE'])
    n['verified'](root/'Caddyfile.before',n['CADDY_BASE'])
    n['verified'](n['NODE'],n['NODE_SHA'])
    n['verified'](n['ADAPTER'],n['ADAPTER_SHA'])
    n['verified'](n['UNIT'],UNIT_SHA)
    for directory in (n['DROPIN'].parent,n['HELPER'].parent,n['ADAPTER'].parent,n['UNIT'].parent):
        for entry in (directory,*directory.parents):
            info=entry.stat()
            if entry.resolve(strict=True)!=entry or info.st_uid or info.st_mode&0o022:raise ValueError('Untrusted shared-source parent')
    if not n['owned_unit_matches']():raise ValueError('This run does not own the exact app unit')
    if os.path.lexists(n['DROPIN']):raise ValueError('Unexpected installed backup drop-in')
    marker=root/'created-dropin'
    if marker.read_bytes()!=b'This rollout created the backup drop-in.\n':raise ValueError('Original drop-in ownership marker differs')
    for path,mode in [(n['HELPER'],0o600),(n['ADAPTER'],0o644),(n['UNIT'],0o644)]:
        info=path.stat()
        if path.is_symlink() or info.st_uid or stat.S_IMODE(info.st_mode)!=mode:raise ValueError('Protected installed source differs')
    if n['state']('learnloop.service')!='inactive' or show(n,'learnloop.service','UnitFileState')!='disabled':raise ValueError('App must remain inactive and disabled')
    backup='asl-hq-encrypted-backup.service'
    if n['state'](backup)!='inactive' or show(n,backup,'Result')!='success' or n['state']('asl-hq-encrypted-backup.timer')!='active':raise ValueError('Healthy backup window required')
    expected={'User':'root','UMask':'0077','NoNewPrivileges':'yes','PrivateTmp':'yes','PrivateDevices':'yes','ProtectSystem':'strict','ProtectHome':'yes','ProtectKernelTunables':'yes','ProtectKernelModules':'yes','ProtectControlGroups':'yes','PrivateUsers':'no','MemoryDenyWriteExecute':'no','ReadWritePaths':'','AmbientCapabilities':''}
    for key,value in expected.items():
        if show(n,backup,key)!=value:raise ValueError('Existing backup boundary changed: '+key)
    extension=n['load'](n['ADAPTER'],'reviewed_existing_adapter')
    extension['release_context']();extension['source_identity']()
    checkpoint=json.loads((root/'capture-manifest.json').read_text())
    imported=json.loads((n['DATA']/'recovery-receipt.json').read_text())
    if imported.get('sourceSha256')!=checkpoint['files'][0]['sha256'] or imported.get('integrity')!='ok':raise ValueError('Original import differs')
    counts=n['table_counts'](root/'learnloop.sqlite')
    if n['table_counts'](n['DATA']/'learnloop.sqlite')!=counts:raise ValueError('Library changed; preserve and inspect')
    with socket.socket() as listener:
        listener.settimeout(2)
        if listener.connect_ex(('127.0.0.1',8830))==0:raise ValueError('Private port occupied')
    return counts


def finish_backup(n,m,counts,dropin):
    run,write,emit=n['run'],n['write'],n['emit']
    n['step']='install-corrected-backup-addition';emit(n['step'])
    if n['state']('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup window changed')
    # Existing adapter and marker are verified, not replaced or re-created.
    n['verified'](n['ADAPTER'],n['ADAPTER_SHA'])
    write(n['DROPIN'],dropin,0o644)
    n['atomic_copy'](n['ROOT']/'hq-scheduled-backup.py',n['HELPER'],n['HELPER_BASE'],0o600)
    run(['systemctl','daemon-reload'])
    effective=run(['systemctl','show','asl-hq-encrypted-backup.service','-p','ReadWritePaths','-p','ProtectSystem']).decode()
    n['check_backup_boundary'](effective)
    if show(n,'asl-hq-encrypted-backup.service','AmbientCapabilities')!='cap_setuid' or show(n,'asl-hq-encrypted-backup.service','NoNewPrivileges')!='yes':raise ValueError('Corrected capability boundary differs')
    n['verified'](n['DROPIN'],n['DROPIN_SHA'])
    previous=show(n,'asl-hq-encrypted-backup.service','InvocationID')
    n['step']='combined-encrypted-backup';emit(n['step'])
    run(['systemctl','start','asl-hq-encrypted-backup.service'],timeout=800)
    invocation=show(n,'asl-hq-encrypted-backup.service','InvocationID')
    if invocation==previous or not re.fullmatch(r'[a-f0-9]{32}',invocation) or show(n,'asl-hq-encrypted-backup.service','Result')!='success':raise ValueError('New successful backup invocation required')
    logs=run(['journalctl','_SYSTEMD_INVOCATION_ID='+invocation,'-o','cat','--no-pager'],timeout=30).decode()
    snapshots=[]
    for line in logs.splitlines():
        try:record=json.loads(line)
        except ValueError:continue
        if isinstance(record,dict) and record.get('status')=='backup_complete':snapshots.append(record.get('snapshot',''))
    if len(snapshots)!=1 or not re.fullmatch(r'[a-f0-9]{64}',snapshots[0]):raise ValueError('Unique new snapshot receipt required')
    recovery=n['recover_from_cloud'](snapshots[0],m)
    account=n['pwd'].getpwnam('learnloop')
    for suffix in ('-wal','-shm'):
        path=n['DATA']/('learnloop.sqlite'+suffix)
        if path.is_symlink() or (path.exists() and path.stat().st_uid!=account.pw_uid):raise ValueError('Unexpected SQLite sidecar owner')
    record={'status':'private-install-and-cloud-retrieval-passed','sourceCommit':n['SOURCE'],'counts':counts,'requiresOffHostAcceptance':True,**recovery,'root':str(n['ROOT']),'caddyUnchanged':n['sha'](n['CADDY'])==n['CADDY_BASE'],'helperSha256':n['sha'](n['HELPER']),'adapterSha256':n['sha'](n['ADAPTER']),'dropinSha256':n['sha'](n['DROPIN']),'capabilityCorrection':'CAP_SETUID retained; NNP preserved','backupInvocation':invocation}
    write(n['ROOT']/'deployment-result.json',(json.dumps(record,indent=2)+'\n').encode())
    n['share_file'](m,'recovery-export.enc');n['share_file'](m,'deployment-result.json')
    emit('private-install-complete',**record)


def resume(n,m,counts,dropin):
    n['step']='verify-private-listener'
    n['run'](['systemctl','start','learnloop.service'],timeout=60)
    for attempt in range(40):
        try:n['health']();break
        except (OSError,ValueError):time.sleep(.5)
    else:raise ValueError('Private app not ready')
    n['verify_private_unit']()
    finish_backup(n,m,counts,dropin)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['resume','publish'])
    parser.add_argument('--verified-snapshot');parser.add_argument('--verified-source-sha')
    args=parser.parse_args()
    n=None;started=False
    try:
        n=load_base();m=n['common']()
        dropin,digest=correction(n);n['DROPIN_SHA']=digest
        if args.action=='publish':
            prior=json.loads((n['ROOT']/MARKER).read_text())
            if prior.get('dropinSha256')!=digest or prior.get('unitSha256')!=UNIT_SHA:raise ValueError('Correction provenance differs')
            n['publish'](m,args)
        else:
            counts=preflight(n)
            n['write'](n['ROOT']/MARKER,(json.dumps({'schema':'learnloop.backup-capability-resume/1','unitSha256':UNIT_SHA,'dropinSha256':digest,'baseOperatorSha256':BASE_OPERATOR_SHA,'sourceDataReimported':False})+'\n').encode())
            started=True
            resume(n,m,counts,dropin)
        return 0
    except Exception as error:
        print(json.dumps({'event':'backup-continuation-failed','step':n.get('step','preflight') if n else 'load-pinned-original','category':type(error).__name__}),flush=True)
        if n and args.action=='publish':
            try:n['report_publication_state']()
            except Exception:print(json.dumps({'event':'publication-state-needs-inspection'}),flush=True)
        elif n and started:
            try:n['contain_failure']()
            except Exception as rollback:print(json.dumps({'event':'containment-needs-inspection','category':type(rollback).__name__}),flush=True)
        return 1


if __name__=='__main__':sys.exit(main())
