const dialog=document.querySelector('#image-view');
let opener;
document.querySelectorAll('[data-zoom]').forEach(button=>{
  button.addEventListener('click',()=>{
    opener=button;
    const image=dialog.querySelector('img');
    image.src=button.dataset.zoom;
    image.alt=button.querySelector('img')?.alt||'Enlarged project visual';
    dialog.showModal();
  });
});
dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{dialog.querySelector('img').removeAttribute('src');opener?.focus();});
document.querySelectorAll('[data-copy]').forEach(button=>{
  button.addEventListener('click',async()=>{
    const box=button.closest('.codebox'), status=box.querySelector('.copy-status');
    try{await navigator.clipboard.writeText(box.querySelector('code').textContent);status.textContent='Copied to clipboard.';}
    catch{status.textContent='Select the text to copy it.';}
  });
});
