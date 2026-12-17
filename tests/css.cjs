const csstree=require('css-tree'),fs=require('fs');
for (const name of ['live/theme.css','live/forest.css']){
 const ast=csstree.parse(fs.readFileSync(name,'utf8'),{positions:true,onParseError:e=>{throw e}});
 let count=0,errors=[];
 csstree.walk(ast,{visit:'Declaration',enter(node){
  const prop=node.property;if(prop.startsWith('--'))return;
  count++;
  const fail=csstree.lexer.matchProperty(prop,node.value).error;
  if(fail&&!/^(min|max|clamp)\(/.test(csstree.generate(node.value))&&!csstree.generate(node.value).includes('var(')) errors.push([prop,node.loc.start.line,fail.message.slice(0,60)]);
 }});
 console.log(name,count,JSON.stringify(errors));
 if(errors.length)process.exitCode=1;
}
