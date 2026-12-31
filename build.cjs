const es=require('esbuild'),fs=require('fs')
const license=fs.readFileSync("LICENSE","utf8")+"\n"+fs.readFileSync("node_modules/three/LICENSE","utf8")
const src='/*! '+license+' */\n'+es.buildSync({entryPoints:['stage.js'],bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>src.replaceAll('</script','<\\/script')))

