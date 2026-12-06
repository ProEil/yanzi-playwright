/* A4 image PDF with byte-accurate xref offsets. No font or server dependency. */
window.makeImagePdf = async (images,width,height) => {
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let size = 0;
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    chunks.push(bytes);
    size += bytes.byteLength;
  }
  function begin(id) { offsets[id] = size; append(id+' 0 obj\n'); }
  function object(id,body) { begin(id); append(body+'\nendobj\n'); }
  function stream(id,dict,bytes) {
    begin(id);
    append('<< '+dict+' /Length '+bytes.length+' >>\nstream\n');
    append(bytes);
    append('\nendstream\nendobj\n');
  }
  const ids = images.map((_,i)=>3+3*i);
  append('%PDF-1.4\n');
  append(new Uint8Array([37,226,227,207,211,10]));
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,'<< /Type /Pages /Count '+ids.length+' /Kids ['+ids.map(id=>id+' 0 R').join(' ')+'] >>');
  for (const [i,id] of ids.entries()) {
    object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Card '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');
    stream(id+1,'',encoder.encode('q 595.28 0 0 841.89 0 0 cm /Card Do Q'));
    stream(id+2,'/Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',new Uint8Array(await images[i].arrayBuffer()));
  }
  const xref = size;
  append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10,'0')+' 00000 n \n');
  append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
};
