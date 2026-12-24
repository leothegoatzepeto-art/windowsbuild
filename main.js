const{app,BrowserWindow,session,desktopCapturer,shell}=require('electron');
const SITE='https://relay-xtod.onrender.com/';
const ours=u=>{try{return new URL(u).origin===new URL(SITE).origin}catch{return false}};
app.setAppUserModelId('com.relay.chat');
app.whenReady().then(()=>{
 const ses=session.defaultSession;
 ses.setPermissionRequestHandler((wc,p,done,d)=>done(ours(d.requestingUrl)&&['media','notifications','fullscreen','speaker-selection','display-capture'].includes(p)));
 /* screen share: Windows picker where available, otherwise the main screen */
 ses.setDisplayMediaRequestHandler((req,done)=>{desktopCapturer.getSources({types:['screen']}).then(s=>done({video:s[0],audio:'loopback'}))},{useSystemPicker:true});
 const win=new BrowserWindow({width:1200,height:800,icon:__dirname+'/icon.png',autoHideMenuBar:true,backgroundColor:'#2a1470'});
 const web=u=>{if(/^https?:/.test(u))shell.openExternal(u)};
 win.webContents.setWindowOpenHandler(({url})=>{web(url);return{action:'deny'}});
 win.webContents.on('will-navigate',(e,u)=>{if(!ours(u)&&!u.startsWith('https://accounts.spotify.com/')){e.preventDefault();web(u)}});
 /* a sleeping free server can take a minute, so keep trying */
 win.webContents.on('did-fail-load',(e,code,desc,url,main)=>{if(main&&code!==-3)setTimeout(()=>win.loadURL(SITE),5000)});
 win.loadURL(SITE)});
app.on('window-all-closed',()=>app.quit());
