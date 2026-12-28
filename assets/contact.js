(() => {
 const form=document.querySelector('#consult-form');
 const done=document.querySelector('#consult-done');
 const count=document.querySelector('#consult-count');
 const error=document.querySelector('#consult-error');
 const submit=form.querySelector('button');
 const fields=Array.from(form.querySelectorAll('[required]'));
 const project=form.elements.project;
 const phone=form.elements.phone;
 const showError=(el,text)=>{
   el.setAttribute('aria-invalid',String(!!text));
   document.getElementById('error-'+el.name).textContent=text;
 };
 function validate(el){
   const value=el.value.trim();
   let message='';
   if (!value) message={
     name:'Enter your name.',email:'Enter your work email.',scope:'Choose a document control service.',
     phone:'Enter your WhatsApp or phone number.',project:'Describe your project and timeline.'
   }[el.name];
   else if (el.type==='email' && (el.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) message='Enter a valid work email address.';
   else if (el.name==='name' && (/\p{N}/u.test(value)||! /\p{L}/u.test(value))) message='Enter a name without numbers.';
   else if (el===phone && !/^[0-9]{7,15}$/.test(value)) message='Use 7 to 15 digits, including your country code.';
   showError(el,message);
   return !message;
 }
 for(const el of [phone,form.elements.name]){
   const clean=s=>el===phone?s.replace(/\D/g,'').slice(0,15):s.replace(/\p{N}/gu,'');
   el.addEventListener('paste',event=>{
     if(!event.clipboardData)return;
     event.preventDefault();
     el.setRangeText(clean(event.clipboardData.getData('text')),el.selectionStart,el.selectionEnd,'end');
     el.dispatchEvent(new Event('input',{bubbles:true}));
   });
   el.addEventListener('input',()=>{
     const next=clean(el.value).slice(0,el.maxLength);
     if(next===el.value)return;
     const cursor=clean(el.value.slice(0,el.selectionStart)).length;
     el.value=next;
     el.setSelectionRange(cursor,cursor);
   });
 }
 form.noValidate=true;
 for(const field of fields){
   field.addEventListener('blur',()=>validate(field));
   field.addEventListener('input',()=>{
     if(field===project)count.textContent=project.value.length+' / 500';
     if(field.getAttribute('aria-invalid')==='true')validate(field);
   });
 }
 form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(submit.disabled)return;
   error.textContent='';
   const invalid=fields.filter(el=>!validate(el));
   if(invalid.length){invalid[0].focus();return}
   if(form.dataset.draft){
     const brief=fields.map(el=>el.name+': '+el.value.trim()).join('\n');
     window.open('https://wa.me/'+form.dataset.draft+'?text='+encodeURIComponent('Hi Abdulla, here is my project brief.\n'+brief),'_blank','noopener,noreferrer');
     return;
   }
   submit.disabled=true;
   submit.querySelector('span').textContent='Sending…';
   try{
     const response=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
     const data=await response.json();
     if(data.token)form.elements.token.value=data.token;
     if(!response.ok || !data.reference){
       for(const el of fields)showError(el,data.errors?.[el.name]||'');
       error.textContent=data.message||'Please check the highlighted fields.';
       fields.find(el=>el.getAttribute('aria-invalid')==='true')?.focus();
       return;
     }
     done.querySelector('strong').textContent=data.reference;
     form.hidden=true;
     done.hidden=false;
     done.focus();
   }catch{error.textContent='Couldn’t confirm your request. Check your connection and try again.'}
   finally{submit.disabled=false;submit.querySelector('span').textContent='Send project brief'}
 });
 done.querySelector('a').onclick=e=>{
   e.preventDefault();
   const token=form.elements.token.value;
   form.reset();
   form.elements.token.value=token;
   count.textContent='0 / 500';
   done.hidden=true;
   form.hidden=false;
   fields[0].focus();
 };
 new IntersectionObserver(([entry])=>{
   document.querySelector('.consult').classList.toggle('in-view',entry.isIntersecting);
 },{rootMargin:'0px 0px 100px'}).observe(document.querySelector('.consult-panel'));
})();
