const projectData={
  north:{number:"01",title:"North House",location:"Mont Kiara",price:"From RM 680k",connection:"2.4 km to station"},
  linea:{number:"02",title:"Linea 17",location:"TRX",price:"From RM 890k",connection:"350m to MRT"},
  verge:{number:"03",title:"The Verge",location:"Old Klang Road",price:"From RM 520k",connection:"Managed option available"}
};

const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target)}
}),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));

const filters=document.querySelectorAll(".filter");
filters.forEach(button=>button.addEventListener("click",()=>{
  filters.forEach(item=>item.classList.remove("active"));button.classList.add("active");
  const selected=button.dataset.filter;
  document.querySelectorAll(".project-card").forEach(card=>{
    card.hidden=selected!=="all"&&!card.dataset.tags.includes(selected);
  });
}));

const dialog=document.querySelector(".project-dialog");
function openProject(id){
  const data=projectData[id];if(!data)return;
  dialog.querySelector(".dialog-title").textContent=data.title;
  dialog.querySelector(".dialog-location").textContent=data.location;
  const values=dialog.querySelectorAll(".dialog-stats strong");values[0].textContent=data.price;values[1].textContent=data.connection;
  dialog.showModal();
}
document.querySelectorAll(".project-card").forEach(card=>card.addEventListener("click",()=>openProject(card.dataset.project)));
dialog.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close()});
dialog.querySelector("a").addEventListener("click",()=>dialog.close());

const selection=document.querySelector(".map-selection");
document.querySelectorAll(".map-pin").forEach(pin=>pin.addEventListener("click",()=>{
  document.querySelectorAll(".map-pin").forEach(item=>item.classList.remove("active"));pin.classList.add("active");
  const data=projectData[pin.dataset.project];selection.querySelector(".selection-number").textContent=data.number;selection.querySelector("strong").textContent=data.title;selection.querySelector("small").textContent=`${data.location} · ${data.connection}`;
}));

document.querySelectorAll(".map-tilt").forEach((button,index)=>button.addEventListener("click",()=>{
  document.querySelectorAll(".map-tilt").forEach(item=>item.classList.remove("active"));button.classList.add("active");
  document.querySelector(".map-stage").classList.toggle("is-flat",index===1);
}));

const nav=document.querySelector(".nav"),menu=document.querySelector(".menu-button");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});
document.querySelectorAll(".nav-links a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));
