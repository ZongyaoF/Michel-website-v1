(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const copy = x => JSON.parse(JSON.stringify(x));
  const stable = x => JSON.stringify(x, (_, value) => value && typeof value === 'object' && !Array.isArray(value) ? Object.keys(value).sort().reduce((result,key)=>(result[key]=value[key],result),{}) : value);
  const empty = () => ({data:{},customExercises:[],showDayLabels:true});
  const messages = {
    en:{eyebrow:'YOUR PRIVATE TRAINING SPACE',signin:'Welcome back.',signup:'Make it a habit.',reset:'Reset your password.',update:'Choose a new password.',intro:'Your training. Your account. Across your devices.',email:'Email',password:'Password (10+ characters)',submit:'Sign in',signupSubmit:'Create account',resetSubmit:'Send reset email',updateSubmit:'Save new password',create:'Create an account',back:'Back to sign in',forgot:'Forgot password?',privacy:'Your records are private to your account. Other users cannot view or change them.',setup:'Email sign-in is being set up. Please check back soon.',verify:'Check your inbox to confirm your email, then sign in. If the address is already registered, use sign in or password reset.',resetSent:'If an account exists for this address, a password reset email will arrive shortly.',updated:'Password updated.',loading:'Loading your account…',saving:'Saving…',saved:'Saved to your account',unsaved:'Unsaved changes — retry or export a backup.',conflict:'Another device has newer changes. Export your changes before refreshing.',retry:'Retry',refresh:'Refresh',logout:'Sign out',account:'Account',refreshConfirm:'Refresh from your account? Any unsaved changes on this page will be discarded. Export a backup first if needed.',discard:'Changes could not be saved. Sign out and discard unsaved changes?',authError:'Unable to sign in. Check your email and password, or confirm your email first.',offline:'Unable to reach your account. Check your connection and retry.',confirmationError:'This link is invalid or has expired. Request a new email.',recoveryHint:'Enter a new password for your account.',tooLarge:'This backup exceeds the account storage limit. Export a backup to keep your changes.'},
    zh:{eyebrow:'你的独立训练空间',signin:'欢迎回来。',signup:'让坚持成为习惯。',reset:'找回密码。',update:'设置新密码。',intro:'登录你的账号，在不同设备上继续训练。',email:'邮箱',password:'密码（至少 10 位）',submit:'登录',signupSubmit:'创建账号',resetSubmit:'发送重置邮件',updateSubmit:'保存新密码',create:'创建账号',back:'返回登录',forgot:'忘记密码？',privacy:'训练记录仅属于你的账号，其他用户无法查看或修改。',setup:'邮箱登录正在接入中，请稍后再来。',verify:'请查收邮件并验证邮箱，然后登录。若此邮箱已注册，请直接登录或找回密码。',resetSent:'如果该邮箱已注册，你将收到密码重置邮件。',updated:'密码已更新。',loading:'正在加载你的账号…',saving:'正在保存…',saved:'已保存到你的账号',unsaved:'更改尚未保存，请重试或导出备份。',conflict:'其他设备已有更新。请先导出当前更改，再刷新账号记录。',retry:'重试',refresh:'刷新',logout:'退出登录',account:'账号',refreshConfirm:'从云端重新加载？本页未保存的更改将被丢弃，如需保留请先导出备份。',discard:'更改未能保存。是否退出并丢弃未保存的更改？',authError:'无法登录。请检查邮箱、密码，或先完成邮箱验证。',offline:'无法连接账号，请检查网络后重试。',confirmationError:'链接已失效或过期，请重新申请邮件。',recoveryHint:'为你的账号输入新密码。',tooLarge:'数据超过账号存储限制，请先导出备份以保留更改。'}
  };
  let lang='en';try{lang=localStorage.getItem('lift-journal-lang')==='zh'?'zh':'en'}catch{}
  const t=k=>messages[lang][k]||k;
  let client=null,userId=null,epoch=0,revision=0,payload=empty(),pending=null,timer=null,inFlight=null,change=0,dirty=false,conflict=false,loadedScript=false,appLoading=null,mode='signin',recovering=false,busy=false,messageKey='',syncKey='saved';
  let accountEmail='';
  function authMessage(k){messageKey=k;$('#authMessage').textContent=t(k)}
  function syncStatus(k){syncKey=k;$('#syncStatus').textContent=t(k);$('#syncStatus').classList.toggle('sync-error',['unsaved','conflict','tooLarge'].includes(k));$('#syncRetry').hidden=!dirty;}
  function paint(){
    $('#authLang').value=lang;$('#authEyebrow').textContent=t('eyebrow');$('#authTitle').textContent=t(mode);$('#authIntro').textContent=t(mode==='update'?'recoveryHint':'intro');$('#emailText').textContent=t('email');$('#passwordText').textContent=t('password');$('#authSubmit').textContent=t(mode==='signin'?'submit':mode+'Submit');$('#authSubmit').disabled=busy||!client;
    $('#emailLabel').hidden=mode==='update';$('#authEmail').required=mode!=='update';$('#passwordLabel').hidden=mode==='reset';$('#authPassword').required=mode!=='reset';$('#authPassword').minLength=mode==='signin'?1:10;$('#authPassword').autocomplete=mode==='signin'?'current-password':'new-password';$('#authMode').textContent=t(mode==='signin'?'create':'back');$('#authMode').hidden=mode==='update';$('#authReset').textContent=t('forgot');$('#authReset').hidden=mode!=='signin';$('#authPrivacy').textContent=t('privacy');$('#authMessage').textContent=messageKey?t(messageKey):'';
    $('#accountEmail').textContent=accountEmail;$('#accountButton').textContent=t('account');$('#logoutButton').textContent=t('logout');$('#refreshCloud').textContent=t('refresh');$('#syncRetry').textContent=t('retry');syncStatus(syncKey);
  }
  function validPayload(p){
    if(!p||typeof p!=='object'||Array.isArray(p)||!p.data||Array.isArray(p.data)||typeof p.data!=='object'||!Array.isArray(p.customExercises)||typeof p.showDayLabels!=='boolean')throw Error('Invalid account data');
    for(const [date,entries] of Object.entries(p.data)){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Array.isArray(entries))throw Error('Invalid date');
      for(const e of entries){if(typeof e.name!=='string'||e.name.length>100||!(e.key===null||Number.isInteger(e.key)&&e.key>=0&&e.key<128)||!Array.isArray(e.sets))throw Error('Invalid exercise');for(const s of e.sets){if(!Number.isFinite(s.weight)||s.weight<0||s.weight>10000||!Number.isInteger(s.reps)||s.reps<0||s.reps>10000)throw Error('Invalid set')}}
    }
    for(const e of p.customExercises){if(!Array.isArray(e)||e.length!==3||e.some(s=>typeof s!=='string'||!s.trim()||s.length>100)||!['Chest · 胸','Legs · 腿','Back · 背','Shoulders · 肩','Arms · 手臂','Core · 核心','Glutes · 臀'].includes(e[2]))throw Error('Invalid custom exercise')}
    return copy(p);
  }
  async function loadAccount(owner,generation){
    const {data,error}=await client.from('workout_states').select('payload,revision').eq('user_id',owner).maybeSingle();
    if(error)throw error;if(userId!==owner||generation!==epoch)return false;
    payload=validPayload(data?.payload||empty());revision=data?.revision||0;pending=null;dirty=false;conflict=false;change=0;syncStatus('saved');
    if(!loadedScript){
      if(!appLoading)appLoading=new Promise((resolve,reject)=>{
        const script=document.createElement('script');script.src='app.js';
        script.onload=()=>{if(typeof window.applyAccountState!=='function'){reject(Error('Application did not initialize'));return}loadedScript=true;resolve()};
        script.onerror=reject;document.body.append(script);
      }).finally(()=>{appLoading=null});
      await appLoading;
    }
    if(userId!==owner||generation!==epoch)return false;
    window.applyAccountState(payload);
    $('#authScreen').hidden=!recovering;$('#appShell').hidden=recovering;paint();return true;
  }
  async function sessionChanged(event,session){
    if(event==='PASSWORD_RECOVERY'){recovering=true;mode='update';$('#authScreen').hidden=false;$('#appShell').hidden=true;paint()}
    const nextId=session?.user?.id||null;
    if(nextId===userId)return;
    epoch++;const generation=epoch;clearTimeout(timer);pending=null;dirty=false;conflict=false;change=0;userId=nextId;accountEmail=session?.user?.email||'';payload=empty();revision=0;
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());window.applyAccountState?.(empty());$('#appShell').hidden=true;$('#authScreen').hidden=false;$('#authPassword').value='';paint();
    if(!nextId){mode='signin';recovering=false;paint();return}
    busy=true;authMessage('loading');paint();
    try{const verified=await client.auth.getUser();if(verified.error||verified.data.user?.id!==nextId)throw Error('Invalid session');await loadAccount(nextId,generation);if(generation===epoch)authMessage('')}
    catch{if(generation===epoch){authMessage('offline');userId=null;accountEmail='';$('#appShell').hidden=true;$('#authScreen').hidden=false}}
    finally{if(generation===epoch){busy=false;paint()}}
  }
  async function flush(){
    clearTimeout(timer);
    if(inFlight)return inFlight;
    const initialOwner=userId;
    inFlight=(async()=>{
      while(dirty&&pending&&userId&&!conflict){
        const owner=userId,generation=epoch,snapshot=copy(pending),sequence=change,expected=revision;
        syncStatus('saving');
        try{
          const {data,error}=await client.rpc('save_workout_state',{expected_user:owner,expected_revision:expected,new_payload:snapshot});
          if(owner!==userId||generation!==epoch)return false;
          if(error){
            if(error.code==='40001'||error.message?.includes('WORKOUT_REVISION_CONFLICT')){
              const current=await client.from('workout_states').select('payload,revision').eq('user_id',owner).single();
              if(owner!==userId||generation!==epoch)return false;
              if(!current.error&&stable(current.data.payload)===stable(snapshot))revision=current.data.revision;
              else{conflict=true;syncStatus('conflict');return false}
            }else throw error;
          }else revision=data;
          payload=snapshot;
          if(sequence===change){dirty=false;pending=null;syncStatus('saved')}
        }catch{if(owner===userId&&generation===epoch)syncStatus('unsaved');return false}
      }
      return !dirty;
    })();
    try{return await inFlight}finally{inFlight=null;if(userId!==initialOwner&&dirty&&!conflict)timer=setTimeout(flush,0)}
  }
  window.WorkoutCloud={
    get state(){return copy(payload)},get userId(){return userId},
    save(next){if(!userId)return;pending=copy(next);dirty=true;change++;try{validPayload(pending);if(new Blob([JSON.stringify(pending)]).size>2000000){syncStatus('tooLarge');return}}catch{syncStatus('unsaved');return}syncStatus(conflict?'conflict':'saving');clearTimeout(timer);if(!conflict)timer=setTimeout(flush,350)},
    setLanguage(value){lang=value;paint()},flush
  };
  $('#authLang').onchange=e=>{lang=e.target.value;try{localStorage.setItem('lift-journal-lang',lang)}catch{}paint()};
  $('#authMode').onclick=()=>{mode=mode==='signin'?'signup':'signin';$('#authPassword').value='';authMessage('');paint()};$('#authReset').onclick=()=>{mode='reset';authMessage('');paint()};
  $('#authForm').onsubmit=async e=>{
    e.preventDefault();if(!client||busy)return;busy=true;authMessage('');paint();
    const email=$('#authEmail').value.trim(),password=$('#authPassword').value,redirectTo=new URL('./',location.href).href;
    try{
      if(mode==='signup'){const r=await client.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}});if(r.error)throw r.error;authMessage('verify');}
      else if(mode==='reset'){const r=await client.auth.resetPasswordForEmail(email,{redirectTo});if(r.error)throw r.error;authMessage('resetSent')}
      else if(mode==='update'){const r=await client.auth.updateUser({password});if(r.error)throw r.error;recovering=false;mode='signin';authMessage('updated');if(userId){$('#authScreen').hidden=true;$('#appShell').hidden=false}}
      else {const r=await client.auth.signInWithPassword({email,password});if(r.error)throw r.error;await sessionChanged('SIGNED_IN',r.data.session)}
    }catch{authMessage(mode==='signin'?'authError':'offline')}finally{$('#authPassword').value='';busy=false;paint()}
  };
  $('#logoutButton').onclick=async()=>{if(dirty&&!await flush()&&!confirm(t('discard')))return;const r=await client.auth.signOut({scope:'local'});if(r.error){syncStatus('unsaved');return}await sessionChanged('SIGNED_OUT',null)};
  $('#refreshCloud').onclick=async()=>{if(!userId)return;if(dirty&&!confirm(t('refreshConfirm')))return;const owner=userId,generation=++epoch;clearTimeout(timer);pending=null;dirty=false;$('#appShell').hidden=true;$('#authScreen').hidden=false;busy=true;authMessage('loading');paint();try{await loadAccount(owner,generation);authMessage('')}catch{authMessage('offline')}finally{busy=false;paint()}};
  $('#syncRetry').onclick=flush;$('#accountButton').onclick=()=>document.querySelector('.cloud-bar').scrollIntoView({behavior:'smooth',block:'center'});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});window.addEventListener('online',()=>{if(dirty&&!conflict)flush()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&dirty)flush()});
  const config=window.WORKOUT_CONFIG||{};
  if(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(config.supabaseUrl||'')&&config.supabasePublishableKey&&!/^(sb_secret_|service_role)/.test(config.supabasePublishableKey)&&window.supabase){
    client=window.supabase.createClient(config.supabaseUrl,config.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'michel-workout-auth'}});
    client.auth.onAuthStateChange((event,session)=>{setTimeout(()=>sessionChanged(event,session),0)});
    client.auth.getSession().then(({data,error})=>{if(error)authMessage('confirmationError');else sessionChanged('INITIAL_SESSION',data.session)});
    if(new URLSearchParams(location.hash.slice(1)).has('error'))authMessage('confirmationError');
  }else authMessage('setup');
  paint();
})();
