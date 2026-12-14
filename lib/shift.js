function shiftAt(value){const d=new Date(value);if(!Number.isFinite(d.getTime()))return 'Não informado';const h=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',hourCycle:'h23'}).format(d));return h>=20?'Fechamento':h>=12?'Meio do dia':h>=9?'Manhã':'Fora do horário operacional'}
module.exports={shiftAt};
