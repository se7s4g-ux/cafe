/* cafe table QR -> A4 PDF, generated in the browser.
   QR encoder: qrcode-generator (MIT) vendored in qrlib.js, no CDN at runtime. */
var CafeQr = (function(){
  function base(){ return location.origin + location.pathname.replace(/platform\/.*$/,''); }
  function rows(text){
    var q = qrcode(0,'M'); q.addData(text); q.make();
    var n=q.getModuleCount(), out=[];
    for(var r=0;r<n;r++){ var row=[]; for(var c=0;c<n;c++) row.push(q.isDark(r,c)); out.push(row); }
    return out;
  }
  function nameImage(name){
    var W=1000,H=200,c=document.createElement('canvas');c.width=W;c.height=H;
    var x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,W,H);
    x.fillStyle='#111111';x.textAlign='center';x.textBaseline='middle';
    var fs=120;x.font='700 '+fs+'px Cairo, Tahoma, sans-serif';
    var w=x.measureText(name).width;
    if(w>W*0.9){ fs=Math.floor(fs*W*0.9/w); x.font='700 '+fs+'px Cairo, Tahoma, sans-serif'; }
    x.fillText(name,W/2,H/2);
    var d=x.getImageData(0,0,W,H).data, rgb=new Uint8Array(W*H*3);
    for(var i=0,j=0;i<d.length;i+=4){ rgb[j++]=d[i]; rgb[j++]=d[i+1]; rgb[j++]=d[i+2]; }
    return {w:W,h:H,data:rgb};
  }
  function deflate(bytes){
    if(typeof CompressionStream==='undefined') return Promise.resolve(null);
    var cs=new CompressionStream('deflate'), w=cs.writable.getWriter();
    w.write(bytes); w.close();
    return new Response(cs.readable).arrayBuffer().then(function(b){ return new Uint8Array(b); });
  }
  function bytes(s){ var a=new Uint8Array(s.length); for(var i=0;i<s.length;i++) a[i]=s.charCodeAt(i)&255; return a; }
  function cat(list){ var n=0,i; for(i=0;i<list.length;i++) n+=list[i].length;
    var o=new Uint8Array(n),p=0; for(i=0;i<list.length;i++){ o.set(list[i],p); p+=list[i].length; } return o; }

  function build(opts){
    var link=base()+'?c='+opts.slug+'&t=';
    var img=nameImage(opts.name||opts.slug);
    return deflate(img.data).then(function(defl){
      var useD=!!defl, idata=useD?defl:img.data;
      var PW=595.28,PH=841.89,M=26,HEAD=80,COLS=3,ROWS=4;
      var cw=(PW-2*M)/COLS, ch=(PH-2*M-HEAD)/ROWS;
      var pages=[],i;
      for(i=0;i<opts.tables.length;i+=COLS*ROWS) pages.push(opts.tables.slice(i,i+COLS*ROWS));
      var streams=[];
      pages.forEach(function(pt){
        var cs='';
        var iw=280, ih=iw*img.h/img.w;
        cs+='q '+iw+' 0 0 '+ih.toFixed(2)+' '+((PW-iw)/2).toFixed(2)+' '+(PH-M-ih).toFixed(2)+' cm /Im1 Do Q\n';
        pt.forEach(function(t,k){
          var r=Math.floor(k/COLS), c=k%COLS;
          var x=M+c*cw, top=PH-M-HEAD-r*ch;
          var qs=Math.min(cw-26, ch-72);
          var qx=x+(cw-qs)/2, qy=top-qs-4;
          var m=rows(link+t), n=m.length, cell=qs/n, rr, cc;
          for(rr=0;rr<n;rr++) for(cc=0;cc<n;cc++) if(m[rr][cc])
            cs+=(qx+cc*cell).toFixed(2)+' '+(qy+(n-1-rr)*cell).toFixed(2)+' '+cell.toFixed(2)+' '+cell.toFixed(2)+' re f\n';
          var nw=Math.min(cw-34,130), nh=nw*img.h/img.w;
          cs+='q '+nw.toFixed(2)+' 0 0 '+nh.toFixed(2)+' '+(x+(cw-nw)/2).toFixed(2)+' '+(qy-nh-8).toFixed(2)+' cm /Im1 Do Q\n';
          cs+='BT /F1 20 Tf '+(x+cw/2-7).toFixed(2)+' '+(qy-nh-32).toFixed(2)+' Td ('+t+') Tj ET\n';
        });
        streams.push(cs);
      });
      var np=pages.length, objs=[], i2;
      var kids=[]; for(i2=0;i2<np;i2++) kids.push((6+2*i2)+' 0 R');
      objs[1]='<< /Type /Catalog /Pages 2 0 R >>';
      objs[2]='<< /Type /Pages /Count '+np+' /Kids ['+kids.join(' ')+'] >>';
      objs[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
      objs[4]={dict:'<< /Type /XObject /Subtype /Image /Width '+img.w+' /Height '+img.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 '+(useD?'/Filter /FlateDecode ':'')+'/Length '+idata.length+' >>', data:idata};
      for(i2=0;i2<np;i2++){
        var cno=5+2*i2, pno=6+2*i2, sd=bytes(streams[i2]);
        objs[cno]={dict:'<< /Length '+sd.length+' >>', data:sd};
        objs[pno]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /Font << /F1 3 0 R >> /XObject << /Im1 4 0 R >> >> /Contents '+cno+' 0 R >>';
      }
      var out=[bytes('%PDF-1.4\n')], offs=[], pos=out[0].length;
      for(i2=1;i2<objs.length;i2++){
        var o=objs[i2], head=bytes(i2+' 0 obj\n'), body, tail;
        if(typeof o==='string'){ body=bytes(o+'\n'); tail=bytes('endobj\n'); }
        else { body=cat([bytes(o.dict+'\nstream\n'),o.data,bytes('\nendstream\n')]); tail=bytes('endobj\n'); }
        offs[i2]=pos;
        out.push(head,body,tail);
        pos+=head.length+body.length+tail.length;
      }
      var xref=pos, xs='xref\n0 '+objs.length+'\n0000000000 65535 f \n';
      for(i2=1;i2<objs.length;i2++) xs+=('0000000000'+offs[i2]).slice(-10)+' 00000 n \n';
      xs+='trailer\n<< /Size '+objs.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
      out.push(bytes(xs));
      return new Blob([cat(out)],{type:'application/pdf'});
    });
  }

  function preview(canvas, text, size){
    var m=rows(text), n=m.length, cell=size/n, ctx=canvas.getContext('2d');
    canvas.width=canvas.height=size;
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,size,size);
    ctx.fillStyle='#000';
    for(var r=0;r<n;r++) for(var c=0;c<n;c++) if(m[r][c]) ctx.fillRect(c*cell,r*cell,Math.ceil(cell),Math.ceil(cell));
  }
  return {build:build, preview:preview, link:function(slug,t){ return base()+'?c='+slug+'&t='+t; }};
})();
