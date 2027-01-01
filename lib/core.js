'use strict';
// The reading and matching rules for search results: how each source's result becomes a stay row,
// and how rows for the same stay from different sources are joined.
// These functions began as a copy of the first page's readers (now public/classic.html). This file is the one in use: it also carries each stay's photo.
// S holds the dates and guests of the search being read.
/* eslint-disable */
module.exports = function (S) {
function nights(){var a=Date.parse(S.checkin+'T00:00:00Z'),b=Date.parse(S.checkout+'T00:00:00Z');if(!isFinite(a)||!isFinite(b))return 0;return Math.round((b-a)/86400000);}
function str(v,max){return String(v==null?'':v).slice(0,max||300);}
function arr(v){return Array.isArray(v)?v:[];}
function num(v){var n=Number(v);return isFinite(n)&&n>0?Math.round(n):0;}
function https(u){u=String(u||'');return u.indexOf('https://')===0?u:'';}
// The first https address found in a value: a string, the first item of a list, or a field of an object.
function firstUrl(v,d){
  d=d||0;if(d>3||v==null)return '';
  if(typeof v==='string')return /^https:\/\/[^\s"'<>]{8,600}$/.test(v)?v:'';
  if(Array.isArray(v))return firstUrl(v[0],d+1);
  if(typeof v==='object'){var ks=Object.keys(v);for(var i=0;i<ks.length;i++){var u=firstUrl(v[ks[i]],d+1);if(u)return u;}}
  return '';
}
// A stay's photo, wherever the source keeps it: the first address under a field named for a photo or an image.
function findImg(o,d){
  d=d||0;if(!o||typeof o!=='object'||d>2)return '';
  var ks=Object.keys(o),i,u;
  for(i=0;i<ks.length;i++){if(/photo|image|img|thumb|picture/i.test(ks[i])){u=firstUrl(o[ks[i]]);if(u)return u;}}
  for(i=0;i<ks.length;i++){var v=o[ks[i]];if(v&&typeof v==='object'&&!Array.isArray(v)){u=findImg(v,d+1);if(u)return u;}}
  return '';
}
function parseMoney(v){var m=String(v==null?'':v).replace(/,/g,'').match(/(\d+(\.\d+)?)/);return m?Math.round(Number(m[1])):0;}
function milesBetween(a,b,c,d){
  if(![a,b,c,d].every(function(x){return typeof x==='number'&&isFinite(x);}))return null;
  var t=Math.PI/180,x=Math.pow(Math.sin((c-a)*t/2),2)+Math.cos(a*t)*Math.cos(c*t)*Math.pow(Math.sin((d-b)*t/2),2);
  return 2*3958.8*Math.asin(Math.sqrt(x));
}
function normName(n){
  var s=String(n||'').toLowerCase();
  try{s=s.normalize('NFD').replace(/[̀-ͯ]/g,'');}catch(e){}
  return s.replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').replace(/\b(hotel|the|le|la|les|and|by|par)\b/g,' ').replace(/\s+/g,' ').trim();
}
function sameStay(a,b){
  if((a.scale||10)!==(b.scale||10))return false;
  if(a.rid&&b.rid)return a.rid===b.rid;
  var x=normName(a.name),y=normName(b.name);
  if(!x||!y)return false;
  if(x===y)return true;
  var d=milesBetween(a.lat,a.lng,b.lat,b.lng);
  if(d==null||d>0.08)return false;
  if(x.indexOf(y)>=0||y.indexOf(x)>=0)return true;
  var tx=x.split(' '),ty=y.split(' '),hit=tx.filter(function(t){return t.length>2&&ty.indexOf(t)>=0;}).length;
  return hit>=Math.max(1,Math.ceil(Math.min(tx.length,ty.length)/2));
}
var BRANDS=/^(hilton|marriott|hyatt|ihg|accor|all\b|best western|choice hotels|ascend hotels|wyndham|radisson|fairmont|omni|sonesta|loews|four seasons|kimpton|melia|nh hotels|scandic|premier inn|drury|sandman|germain|westin|sheraton|ritz|delta hotels|holiday inn|intercontinental|novotel|sofitel|ibis|mercure|la quinta|motel 6|red roof|extended stay)/i;
function parseExpedia(p,kind){
  return arr(p&&p.data).map(function(x){x=x||{};var g=x.geo_location||{};
    if(x.currency&&x.currency!=='USD')return null;
    return {name:str(x.hotel_name,90),lat:Number(g.latitude),lng:Number(g.longitude),rating:Number(x.guest_rating)||0,reviews:Number(x.guest_review_count)||0,kind:kind||'',district:'',amen:[],img:findImg(x),
      prices:[{source:'Expedia',total:num(x.total_price),tax:/tax/i.test(String(x.tax_and_fee_clarify_message||'')),url:https(x.url),attrs:[]}]};
  }).filter(function(o){return o&&o.name&&o.prices[0].total;});
}
function parseBooking(p){
  return arr(p&&p.accommodations).map(function(x){x=x||{};var l=x.location||{},c=l.coordinates||{},r=x.rating||{},pr=x.price||{};
    if(pr.currency&&pr.currency!=='USD')return null;
    return {name:str(x.name,90),lat:Number(c.latitude),lng:Number(c.longitude),rating:Number(r.review_score)||0,reviews:Number(r.number_of_reviews)||0,kind:str(x.accommodationType,30),district:str(l.district_name,60),img:findImg(x),
      amen:arr(x.facilities).slice(0,30).map(function(f){return str(f,40);}),
      prices:[{source:'Booking.com',total:num(pr.book),exact:Number(pr.book)>0?Math.round(Number(pr.book)*100)/100:0,tax:false,url:https(x.url),attrs:[],pid:Number(x.id)>0?Number(x.id):0,at:isFinite(Number(c.latitude))&&isFinite(Number(c.longitude))?[Number(c.latitude),Number(c.longitude)]:null}]};
  }).filter(function(o){return o&&o.name&&o.prices[0].total;});
}
function parseTrivago(p){
  return arr(p&&p.accommodations).map(function(x){x=x||{};
    var prices=arr(x.deals).slice(0,6).map(function(d){d=d||{};
      if(d.currency&&d.currency!=='USD')return null;
      var adv=str(d.advertiser,40),site=/^hotel site$/i.test(adv),direct=site||BRANDS.test(adv);
      return {source:direct?(site?'Hotel\u2019s own site':adv+' direct')+' (via Trivago)':'Trivago, '+adv,direct:direct,total:parseMoney(d.price_per_stay),tax:false,url:https(d.deal_url),attrs:arr(d.price_attributes).slice(0,4).map(function(a){return str(a&&a.name,40);}).filter(Boolean)};
    }).filter(function(d){return d&&d.total;});
    return {name:str(x.accommodation_name,90),lat:Number(x.latitude),lng:Number(x.longitude),rating:Number(x.review_rating)||0,reviews:Number(String(x.review_count||'').replace(/[^0-9]/g,''))||0,kind:'',district:'',img:https(x.main_image),
      amen:String(x.top_amenities||'').split(',').map(function(a){return str(a.trim(),40);}).filter(Boolean).slice(0,8),prices:prices};
  }).filter(function(o){return o.name&&o.prices.length;});
}
function parseTripadvisor(p){
  return arr(p&&p.hotels).map(function(x){x=x||{};
    var g=x.geocode||{},pi=x.priceInfo||{},of=arr((x.metaResult||{}).primaryOffers)[0]||{},rs=x.reviewSummary||{};
    var total=parseMoney(pi.displayPrice||of.displayPrice),pm=/[?&]p=([^&]+)/.exec(String(of.commerceUrl||'')),partner='';
    try{partner=pm?decodeURIComponent(pm[1]).replace(/[^A-Za-z0-9 .&-]/g,'').slice(0,30):'';}catch(e){}
    var tx=str(pi.displayTaxesAndFees||of.displayTaxesAndFees,12),path=String(x.hotelReviewUrl||''),r=Number(rs.rating)||0;
    var tpl=String(((x.thumbnail||{}).photoSizeDynamic||{}).urlTemplate||''),img=https(tpl.replace('{width}','600').replace('{height}','400'));
    if(!total||String(pi.availabilityStatus||of.availabilityStatus||'AVAILABLE')!=='AVAILABLE')return null;
    return {name:str(x.hotelName,90),lat:Number(g.latitude),lng:Number(g.longitude),rating:r?Math.round(r*20)/10:0,reviews:0,scale:10,rental:false,kind:'',district:'',img:img,
      amen:r?['Tripadvisor rating '+r+' of 5'+(rs.count?' from '+Number(rs.count).toLocaleString('en-US')+' reviews':'')]:[],
      prices:[{source:'Tripadvisor',total:total,tax:false,url:path.indexOf('/Hotel_Review')===0?'https://www.tripadvisor.com'+path:'',attrs:(partner?['Offer from '+partner]:[]).concat(/\d/.test(tx)?['Taxes and fees '+tx+' more']:[])}]};
  }).filter(function(o){return o&&o.name;});
}
function abHalf(t){t=String(t||'').replace(/,\s*$/,'').trim();var h=t.length/2;return t.length%2===0&&t.slice(0,h)===t.slice(h)?t.slice(0,h):t;}
function parseAirbnbPage(p,within){
  if(p&&Array.isArray(p.airbnb))return p.airbnb.map(function(x){x=x||{};
    var rid=str(x.rid,24),title=str(x.title,80),second=str(x.subtitle,90),hotel=/^Hotel in /i.test(second)||arr(x.badges).indexOf('Featured hotel')>=0;
    if(!rid||!num(x.total)||Number(x.nights)!==nights())return null;
    var name=hotel?title:(second||title);if(!name)return null;
    var area=/ in (.+)$/.exec(hotel?second:title);
    return {name:name,lat:typeof x.lat==='number'?x.lat:NaN,lng:typeof x.lng==='number'?x.lng:NaN,within:within,rid:rid,rating:Number(x.rating)||0,reviews:Number(x.reviews)||0,scale:5,rental:true,img:https(x.img),
      kind:hotel?'Hotel room on Airbnb':'Rental on Airbnb',district:area?str(area[1],40):'',amen:(hotel?[]:[title]).concat(arr(x.beds).map(function(b){return str(b,40);}),x.free_cancellation?['Free cancellation']:[]),
      prices:[{source:'Airbnb',total:num(x.total),tax:false,url:'https://www.airbnb.com/rooms/'+rid+'?check_in='+S.checkin+'&check_out='+S.checkout+'&'+(S.airbnb||('adults='+S.guests)),attrs:['Includes Airbnb fees'].concat(x.discounted?['Discounted']:[]),
        // What the search page itself says about this listing's beds and bathroom, kept with Airbnb's own listing number.
        ab:{id:rid,lines:arr(x.beds).map(function(b){return str(b,40);}).slice(0,6),free:!!x.free_cancellation}}]};
  }).filter(Boolean);
  var md='';
  try{var b=p&&typeof p.body==='string'?JSON.parse(p.body):p;md=String((b&&b.markdown)||(p&&p.markdown)||'');}catch(e){md='';}
  var parts=md.split(/\]\(https:\/\/www\.airbnb\.[a-z.]+\/rooms\/(\d+)[^)]*\)/),rows=[],seen={};
  for(var i=1;i<parts.length;i+=2){
    var rid=parts[i],seg=String(parts[i+1]||'').split(/\n## /)[0];
    if(seen[rid])continue;
    var pm=/\$([\d,]+) for (\d+) nights?/.exec(seg);if(!pm||Number(pm[2])!==nights())continue;
    var rt=/([\d.]+) out of 5 average rating,\s*([\d,]+) reviews?/.exec(seg);
    var lines=seg.split(/\n/).map(function(x){return x.trim();}).filter(function(x){
      return x&&!/^(!?\[|Photo \d|\+?\$|for \d|Pay \$|Free cancellation|Extended stay|Featured hotel|Guest favorite|Top guest favorite|Superhost|Show price|Prices include)/i.test(x)&&!/out of 5 average rating/.test(x);});
    var title=str(lines[0],80),second=str(lines[1],90),hotel=/^Hotel in /i.test(second)||/Featured hotel/.test(seg);
    var beds=lines.filter(function(x){return /\b(bed|beds|bedroom|bedrooms|bath|baths)\b/.test(x)&&/\d/.test(x)&&x!==title&&x!==second;})[0]||'';
    var bedList=beds?beds.split('·').map(abHalf).filter(Boolean):[];
    var name=hotel?title:(second&&second!==beds?second:title);if(!name)continue;
    var area=/ in (.+)$/.exec(hotel?second:title);
    seen[rid]=1;
    rows.push({name:name,lat:NaN,lng:NaN,within:within,rid:rid,rating:rt?Number(rt[1]):0,reviews:rt?Number(rt[2].replace(/,/g,'')):0,scale:5,rental:true,
      kind:hotel?'Hotel room on Airbnb':'Rental on Airbnb',district:area?str(area[1],40):'',amen:(hotel?[]:[title]).concat(bedList,/Free cancellation/.test(seg)?['Free cancellation']:[]),
      prices:[{source:'Airbnb',total:parseMoney(pm[1]),tax:false,url:'https://www.airbnb.com/rooms/'+rid+'?check_in='+S.checkin+'&check_out='+S.checkout+'&'+(S.airbnb||('adults='+S.guests)),attrs:['Includes Airbnb fees'].concat(/originally/.test(seg)?['Discounted']:[])}]});
  }
  return rows;
}
function mergeInto(list,rows){
  rows.forEach(function(r){
    var hit=list.filter(function(o){return sameStay(o,r);})[0];
    var at=isFinite(r.lat)&&isFinite(r.lng)?[r.lat,r.lng]:null;
    if(!hit){r.pos=at?[at]:[];list.push(r);return;}
    if(at)hit.pos.push(at);
    r.prices.forEach(function(p){
      var dup=hit.prices.filter(function(q){return q.source===p.source;})[0];
      if(!dup)hit.prices.push(p);else if(p.total<dup.total){dup.total=p.total;dup.url=p.url;dup.attrs=p.attrs;dup.pid=p.pid;dup.at=p.at;dup.exact=p.exact;dup.ab=p.ab;}
    });
    if(r.reviews>hit.reviews&&(r.scale||10)===(hit.scale||10)){hit.rating=r.rating;hit.reviews=r.reviews;}
    if(!hit.kind&&r.kind)hit.kind=r.kind;
    if(!hit.district&&r.district)hit.district=r.district;
    if(r.amen.length>hit.amen.length)hit.amen=r.amen;
    if(r.kit){hit.kit=hit.kit||[];r.kit.forEach(function(k){if(hit.kit.indexOf(k)<0)hit.kit.push(k);});}
    if(!isFinite(hit.lat)&&isFinite(r.lat)){hit.lat=r.lat;hit.lng=r.lng;}
    if(!hit.img&&r.img)hit.img=r.img;
  });
}
return { nights: nights, str: str, milesBetween: milesBetween, normName: normName, mergeInto: mergeInto,
  parseExpedia: parseExpedia, parseBooking: parseBooking, parseTrivago: parseTrivago, parseTripadvisor: parseTripadvisor, parseAirbnbPage: parseAirbnbPage };
};
