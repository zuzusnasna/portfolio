// 자기 높이를 부모 페이지에 알려 iframe 안에 스크롤이 생기지 않게 한다
const sendH=()=>parent.postMessage({demoH:document.documentElement.scrollHeight,src:location.pathname},'*');
new ResizeObserver(sendH).observe(document.body);addEventListener('load',sendH);
