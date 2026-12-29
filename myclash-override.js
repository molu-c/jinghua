// 覆写脚本：自动/手动/AI/漏网之鱼/直连（抄 MyClash 直连规则与策略组）/美日港台新
function main(config) {
  const icon="https://fastly.jsdelivr.net/gh/AIsouler/MyClash@main/Icons/svg/";
  const base = "https://fastly.jsdelivr.net/gh/appshubcc/bett-rules@meta/geo/";
  const dom = (n, f) => ({type:"http", format:"mrs", interval:86400, behavior:"domain", url:base+f, path:"./ruleset/"+f.split("/").pop(), "path-in-bundle":"geo/"+f});
  const ipc = (n, f) => ({type:"http", format:"mrs", interval:86400, behavior:"ipcidr", url:base+f, path:"./ruleset/"+n+".mrs", "path-in-bundle":"geo/"+f});
  config["rule-providers"] = Object.assign({}, config["rule-providers"], {
    private: dom("private","geosite/private.mrs"),
    private_ip: ipc("private_ip","geoip/private.mrs"),
    "geolocation-cn": dom("geolocation-cn","geosite/geolocation-cn.mrs"),
    "geolocation-!cn": dom("geolocation-!cn","geosite/geolocation-!cn.mrs"),
    games_cn: dom("games_cn","geosite/category-games@cn.mrs"),
    games_download_cn: dom("games_download_cn","geosite/category-game-platforms-download@cn.mrs"),
    synology: dom("synology","geosite/synology.mrs"),
    nvidia_cn: dom("nvidia_cn","geosite/nvidia@cn.mrs"),
    apple_cn: dom("apple_cn","geosite/apple@cn.mrs"),
    microsoft_cn: dom("microsoft_cn","geosite/microsoft@cn.mrs"),
    cn_ip: ipc("cn_ip","geoip/cn.mrs"),
    cn: dom("cn","geosite/cn.mrs"),
    "private-ip": {type:"http", format:"mrs", behavior:"ipcidr", url:"https://gh-proxy.com/https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geoip/private.mrs", path:"./ruleset/private-ip.mrs", interval:86400},
  });
  const directProxies = [
    {name:"🇨🇳 直连 | 双栈", type:"direct"},
    {name:"🇨🇳 直连 | IPv4优先", type:"direct", "ip-version":"ipv4-prefer"},
    {name:"🇨🇳 直连 | IPv6优先", type:"direct", "ip-version":"ipv6-prefer"},
    {name:"🇨🇳 直连 | 仅IPv4", type:"direct", "ip-version":"ipv4"},
    {name:"🇨🇳 直连 | 仅IPv6", type:"direct", "ip-version":"ipv6"},
  ];
  config.proxies = [...(config.proxies||[]).filter(p=>!directProxies.some(d=>d.name===p.name)), ...directProxies];
  const names = (config.proxies||[]).filter(p=>p.type!=="direct").map(p=>p.name);
  const regionIcons={"美国":"America.svg","日本":"Japan.svg","香港":"HongKong.svg","台湾":"Taiwan.svg","新加坡":"Singapore.svg"};
  const regions = {"美国":/🇺🇸|美国|纽约|洛杉矶|旧金山|芝加哥|休斯顿|迈阿密|西雅图|波士顿|华盛顿|拉斯维加斯|圣何塞|(?<![A-Za-z])USA?(?![A-Za-z])|america|united\s*states/i,"日本":/🇯🇵|日本|东京|大阪|京都|(?<![A-Za-z])JPN?(?![A-Za-z])|japan/i,"香港":/🇭🇰|香港|(?<![A-Za-z])HKG?(?![A-Za-z])|hong\s*kong/i,"台湾":/🇹🇼|台湾|台北|高雄|(?<![A-Za-z])TWN?(?![A-Za-z])|taiwan/i,"新加坡":/🇸🇬|新加坡|狮城|(?<![A-Za-z])SGP?(?![A-Za-z])|singapore/i};
  const groups=[], regionNames=[];
  for (const [name,re] of Object.entries(regions)) {
    const list = names.filter(n=>re.test(n));
    if (list.length) { groups.push({name,type:"select",icon:icon+regionIcons[name],proxies:[name+"自动",...list]}); groups.push({name:name+"自动",type:"url-test",hidden:true,icon:icon+"Auto.svg",proxies:list,url:"https://captive.apple.com",interval:600,tolerance:10,lazy:true,timeout:5000,"max-failed-times":3}); regionNames.push(name); }
  }
  groups.push({name:"GLOBAL",type:"select",icon:icon+"Global.svg",proxies:["默认代理","自动选择","手动选择","AI","漏网之鱼","直连",...regionNames]});
  groups.unshift(
    {name:"默认代理",type:"select",icon:icon+"Proxy.svg",proxies:["自动选择","手动选择",...regionNames]},
    {name:"自动选择",type:"url-test",icon:icon+"Auto.svg",proxies:names,"exclude-type":"direct",url:"https://captive.apple.com",interval:600,tolerance:10,lazy:true,timeout:5000,"max-failed-times":3},
    {name:"手动选择",type:"select",icon:icon+"Static.svg",proxies:[...regionNames,...names],"exclude-type":"direct"},
    {name:"AI",type:"select",icon:icon+"OpenAI.svg",proxies:["自动选择","手动选择",...regionNames]},
    {name:"漏网之鱼",type:"select",icon:icon+"Stack.svg",proxies:["自动选择","手动选择",...regionNames]},
    {name:"直连",type:"select",icon:icon+"China.svg",proxies:directProxies.map(p=>p.name)},
    {name:"🏠 私有网络",type:"select",icon:icon+"China.svg",proxies:["默认代理","自动选择","手动选择",...regionNames,"DIRECT","直连"]},
  );
  config["proxy-groups"]=groups;
  config.rules=[
    "DOMAIN,localhost,DIRECT","DOMAIN-SUFFIX,lan,DIRECT","DOMAIN-SUFFIX,local,DIRECT","IP-CIDR,127.0.0.0/8,DIRECT,no-resolve","IP-CIDR,10.0.0.0/8,DIRECT,no-resolve","IP-CIDR,172.16.0.0/12,DIRECT,no-resolve","IP-CIDR,192.168.0.0/16,DIRECT,no-resolve","IP-CIDR6,::1/128,DIRECT,no-resolve","IP-CIDR6,fc00::/7,DIRECT,no-resolve","IP-CIDR6,fe80::/10,DIRECT,no-resolve","RULE-SET,private-ip,🏠 私有网络,no-resolve","RULE-SET,private,DIRECT","RULE-SET,private_ip,DIRECT,no-resolve",
    "RULE-SET,geolocation-cn,直连","RULE-SET,games_cn,直连","RULE-SET,games_download_cn,直连","RULE-SET,synology,直连","RULE-SET,nvidia_cn,直连","RULE-SET,apple_cn,直连","RULE-SET,microsoft_cn,直连",
    "DOMAIN-SUFFIX,openai.com,AI","DOMAIN-SUFFIX,chatgpt.com,AI","DOMAIN-SUFFIX,claude.ai,AI","DOMAIN-SUFFIX,anthropic.com,AI","DOMAIN-SUFFIX,gemini.google.com,AI","DOMAIN-SUFFIX,muse.ai,AI",
    "RULE-SET,geolocation-!cn,默认代理","RULE-SET,cn,直连","RULE-SET,cn_ip,直连,no-resolve","MATCH,漏网之鱼",
  ];
  return config;
}
