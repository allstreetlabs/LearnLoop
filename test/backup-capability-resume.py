"""D-only continuation guards and containment; no host, credentials or network."""
import argparse,hashlib,importlib.util,json,os,pathlib,socket,stat,sys,tempfile,types,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
ROOT=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/deployment-20261128')
WORK=pathlib.Path(tempfile.mkdtemp(prefix='backup-continuation-',dir=ROOT))
spec=importlib.util.spec_from_file_location('continuation',REPO/'deploy/asl-hq/resume-backup-capability.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
original_stat=pathlib.Path.stat
modes={}
def fixture_stat(path,*args,**kwargs):
    info=original_stat(path,*args,**kwargs);values=list(info);values[4]=0
    values[0]=stat.S_IFMT(info.st_mode)|(0o755 if stat.S_ISDIR(info.st_mode) else modes.get(str(path),0o600))
    return os.stat_result(values)


class ContinuationTests(unittest.TestCase):
    def setUp(self):
        self.root=pathlib.Path(tempfile.mkdtemp(prefix='case-',dir=WORK));root=self.root
        n={'__name__':'original_fixture','__file__':str(root/'install-pilot-v3.py')}
        exec(compile((REPO/'deploy/asl-hq/install-pilot.py').read_bytes(),'original_fixture','exec'),n)
        self.n=n;self.calls=[];self.retrieved=[];self.inv='1'*32
        def file(name,data,mode=0o600):
            p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data);modes[str(p)]=mode;return p
        n.update(CADDY=file('etc/Caddyfile',b'existing routes',0o644),HELPER=file('libexec/helper.py',b'baseline'),ADAPTER=file('libexec/adapter.py',b'reviewed adapter',0o644),UNIT=file('etc/learnloop.service',b'owned v3 unit',0o644),NODE=file('opt/node',b'pinned runtime',0o755),DATA=root/'data',DROPIN=root/'etc/backup.service.d/learnloop.conf')
        n['DATA'].mkdir();n['DROPIN'].parent.mkdir()
        for key,value in [('CADDY_BASE',n['CADDY']),('HELPER_BASE',n['HELPER']),('ADAPTER_SHA',n['ADAPTER']),('NODE_SHA',n['NODE'])]:n[key]=n['sha'](value)
        self.unit_patch=patch.object(module,'UNIT_SHA',n['sha'](n['UNIT']));self.unit_patch.start()
        file('backup-helper.before',n['HELPER'].read_bytes());file('Caddyfile.before',n['CADDY'].read_bytes())
        file('hq-scheduled-backup.py',b'reviewed additive helper');n['HELPER_NEW']=n['sha'](root/'hq-scheduled-backup.py')
        file('learnloop.conf',(REPO/'deploy/asl-hq/backup/learnloop.conf').read_bytes())
        file('created-dropin',b'This rollout created the backup drop-in.\n')
        file('capture-manifest.json',json.dumps({'files':[{'sha256':'a'*64}]}).encode())
        file('data/recovery-receipt.json',json.dumps({'sourceSha256':'a'*64,'integrity':'ok'}).encode())
        file('learnloop.sqlite',b'fictional original');file('data/learnloop.sqlite',b'fictional imported')
        self.counts={'users':2,'items':48,'review_events':3}
        self.props={'User':'root','UMask':'0077','NoNewPrivileges':'yes','PrivateTmp':'yes','PrivateDevices':'yes','ProtectSystem':'strict','ProtectHome':'yes','ProtectKernelTunables':'yes','ProtectKernelModules':'yes','ProtectControlGroups':'yes','PrivateUsers':'no','MemoryDenyWriteExecute':'no','ReadWritePaths':'','AmbientCapabilities':'','Result':'success','UnitFileState':'disabled'}
        def run(argv,**kwargs):
            self.calls.append(argv)
            if argv[:2]==['systemctl','show']:
                if argv[-1]=='--value':
                    key=argv[-2]
                    if key=='InvocationID':return self.inv.encode()
                    if n['DROPIN'].exists() and key=='AmbientCapabilities':return b'cap_setuid'
                    return self.props[key].encode()
                return b'ReadWritePaths=/var/lib/learnloop\nProtectSystem=strict\n'
            if argv[:3]==['systemctl','start','asl-hq-encrypted-backup.service']:self.inv='2'*32;return b''
            if argv[:1]==['journalctl']:return json.dumps({'status':'backup_complete','snapshot':'b'*64}).encode()
            if argv[:2] in (['systemctl','daemon-reload'],['systemctl','start'],['systemctl','disable']):return b''
            raise AssertionError('Unexpected command: '+str(argv))
        def recover(snapshot,m):
            self.retrieved.append(snapshot);n['write'](root/'recovery-export.enc',b'FICTIONAL_CIPHERTEXT')
            return {'snapshot':snapshot,'checkpointSha256':'c'*64,'encryptedExportSha256':n['sha'](root/'recovery-export.enc'),'combinedVerification':'passed'}
        n.update(run=run,state=lambda unit:'active' if unit.endswith('.timer') else 'inactive',owned_unit_matches=lambda:True,load=lambda *args:{'release_context':lambda:None,'source_identity':lambda:(1,2)},table_counts=lambda path:self.counts.copy(),recover_from_cloud=recover,share_file=lambda m,name:self.calls.append(['share',name]),pwd=types.SimpleNamespace(getpwnam=lambda name:types.SimpleNamespace(pw_uid=1000,pw_gid=1000)),emit=lambda *args,**kwargs:None,health=lambda:None,verify_private_unit=lambda:None,common=lambda:{'runId':'deploy-20261130T185319Z'})
        self.stat_patch=patch.object(pathlib.Path,'stat',fixture_stat);self.stat_patch.start()
        self.socket_patch=patch.object(socket.socket,'connect_ex',return_value=111);self.socket_patch.start()
        self.dropin,self.digest=module.correction(n);n['DROPIN_SHA']=self.digest
    def tearDown(self):
        self.socket_patch.stop();self.stat_patch.stop();self.unit_patch.stop()
    def test_01_correction_preserves_reviewed_source_and_restricts_change(self):
        before=(self.root/'learnloop.conf').read_bytes()
        self.assertEqual(self.dropin,before+module.APPEND)
        self.assertEqual(self.dropin.count(b'AmbientCapabilities='),1)
        self.assertIn(b'CAP_SETUID\n',self.dropin)
        self.assertEqual((self.root/'learnloop.conf').read_bytes(),before)
        self.assertEqual(module.preflight(self.n),self.counts)
    def test_02_advanced_state_blocks_retry_before_mutation(self):
        for name in [module.MARKER,'deployment-result.json','publication-progress.json','recovery-export.enc','retrieved-from-b2']:
            with self.subTest(name=name):
                path=self.root/name;path.write_text('existing')
                self.assertRaises(ValueError,module.preflight,self.n);path.unlink()
                self.assertEqual(self.n['HELPER'].read_bytes(),b'baseline');self.assertFalse(self.n['DROPIN'].exists())
    def test_03_changed_shared_helper_and_unowned_unit_are_preserved(self):
        self.n['HELPER'].write_bytes(b'concurrent owner edit')
        self.assertRaises(ValueError,module.preflight,self.n)
        self.assertEqual(self.n['HELPER'].read_bytes(),b'concurrent owner edit')
        self.n['HELPER'].write_bytes(b'baseline');self.n['owned_unit_matches']=lambda:False
        self.assertRaises(ValueError,module.preflight,self.n)
    def test_04_backup_boundary_drift_blocks_mutation(self):
        for prop,new in [('NoNewPrivileges','no'),('AmbientCapabilities','cap_setuid'),('ReadWritePaths','/var/lib')]:
            old=self.props[prop];self.props[prop]=new
            self.assertRaises(ValueError,module.preflight,self.n);self.props[prop]=old
            self.assertFalse(self.n['DROPIN'].exists())
    def test_05_completion_keeps_existing_adapter_marker_import_and_requires_offhost(self):
        adapter=self.n['ADAPTER'].read_bytes();marker=(self.root/'created-dropin').read_bytes()
        counts=module.preflight(self.n)
        module.finish_backup(self.n,{},counts,self.dropin)
        result=json.loads((self.root/'deployment-result.json').read_text())
        self.assertEqual(self.retrieved,['b'*64]);self.assertTrue(result['requiresOffHostAcceptance'])
        self.assertEqual(result['dropinSha256'],self.digest)
        self.assertEqual(self.n['ADAPTER'].read_bytes(),adapter);self.assertEqual((self.root/'created-dropin').read_bytes(),marker)
        self.assertEqual((self.root/'data/learnloop.sqlite').read_bytes(),b'fictional imported')
        self.assertFalse(any('caddy.service' in command for command in self.calls))
    def test_06_failed_combined_backup_contains_exact_new_dropin_and_helper(self):
        original=self.n['run']
        def fail(argv,**kw):
            if argv[:3]==['systemctl','start','asl-hq-encrypted-backup.service']:raise RuntimeError('Fictional failure')
            return original(argv,**kw)
        self.n['run']=fail
        with patch.object(module,'load_base',return_value=self.n),patch.object(sys,'argv',['resume-test','resume']):
            self.assertEqual(module.main(),1)
        self.assertEqual(self.n['HELPER'].read_bytes(),b'baseline');self.assertFalse(self.n['DROPIN'].exists())
        self.assertTrue((self.root/module.MARKER).exists())
        self.assertIn(['systemctl','disable','--now','learnloop.service'],self.calls)
        self.assertEqual((self.root/'data/learnloop.sqlite').read_bytes(),b'fictional imported')
    def test_07_ambiguous_snapshot_is_not_retrieved(self):
        original=self.n['run']
        def ambiguous(argv,**kw):
            if argv[:1]==['journalctl']:return b'\n'.join([json.dumps({'status':'backup_complete','snapshot':'b'*64}).encode()]*2)
            return original(argv,**kw)
        self.n['run']=ambiguous
        self.assertRaises(ValueError,module.finish_backup,self.n,{},self.counts,self.dropin)
        self.assertEqual(self.retrieved,[])
    def test_08_publication_requires_matching_offhost_attestation_with_corrected_pin(self):
        module.finish_backup(self.n,{},self.counts,self.dropin)
        args=argparse.Namespace(verified_snapshot='d'*64,verified_source_sha='c'*64)
        self.assertRaises(ValueError,self.n['publish'],{},args)
        self.assertEqual(self.n['CADDY'].read_bytes(),b'existing routes')
    def test_09_active_backup_defers_containment(self):
        self.n['write'](self.n['DROPIN'],self.dropin,0o644)
        self.n['atomic_copy'](self.root/'hq-scheduled-backup.py',self.n['HELPER'],self.n['HELPER_BASE'],0o600)
        self.n['state']=lambda unit:'activating'
        before=len(self.calls);self.n['contain_failure']()
        self.assertEqual(len(self.calls),before);self.assertTrue(self.n['DROPIN'].exists())
        self.assertEqual(self.n['sha'](self.n['HELPER']),self.n['HELPER_NEW'])


if __name__=='__main__':
    import sys
    result=unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(ContinuationTests))
    print(json.dumps({'status':'passed' if result.wasSuccessful() else 'failed','work':str(WORK),'tests':result.testsRun,'hostActions':False,'drvfsOwnershipMetadataSubstituted':True}))
    raise SystemExit(0 if result.wasSuccessful() else 1)
