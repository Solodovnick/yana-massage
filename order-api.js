'use strict';
async function orderRequest(operation, payload) {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  try {
    const response=await fetch('https://asdeokgvdyliarwnhkvr.supabase.co/functions/v1/yana-orders-v1/'+operation,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
      signal:controller.signal,credentials:'omit',redirect:'error'
    });
    if(!response.ok) throw Object.assign(Error('orders'),{status:response.status});
    return await response.json();
  } finally {clearTimeout(timeout);}
}
function orderProblem(error) {
  return error.status===429 ? 'Слишком много запросов. Повторите через минуту.' :
    'Нет связи с сервером заказов. Попробуйте ещё раз.';
}
