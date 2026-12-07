/* Native high-resolution Canvas rendering; logical layout stays unchanged. */
(function(){
"use strict";
function dimensions(width,height,mobile){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error("Invalid PNG dimensions.");
 const maxSide=mobile?8192:16000,maxPixels=mobile?15000000:64000000;
 const cap=Math.min(3,maxSide/width,maxSide/height,Math.sqrt(maxPixels/(width*height)));
 const scale=cap>=1?Math.floor(cap*4)/4:cap;
 return {width:Math.max(1,Math.floor(width*scale)),height:Math.max(1,Math.floor(height*scale)),scale};
}
function setup(canvas,width,height){
 const mobile=matchMedia("(pointer: coarse)").matches||/iPad|iPhone|iPod|Android/i.test(navigator.userAgent);
 const d=dimensions(width,height,mobile);
 canvas.width=d.width;canvas.height=d.height;
 const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas is unavailable.");
 ctx.setTransform(d.width/width,0,0,d.height/height,0,0);
 return ctx;
}
window.RokPng={dimensions,setup};
})();
