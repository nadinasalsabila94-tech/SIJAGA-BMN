/* Lapisan penyimpanan lokal SIJAGA BMN. Data tersimpan pada browser/perangkat yang digunakan. */
(function(){
  const api={
    read(key,fallback){try{const raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw)}catch(e){console.warn("Data SIJAGA tidak dapat dibaca:",key,e);return fallback}},
    write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){alert("Penyimpanan browser penuh atau tidak tersedia. Ekspor/cadangkan data terlebih dahulu.");console.error(e);return false}},
    remove(key){localStorage.removeItem(key)}
  };
  window.SIJAGAData=api;
})();
