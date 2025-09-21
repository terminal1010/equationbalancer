// List of valid chemical elements for validation
// All known chemical elements (symbols)
const validElements = new Set([
  "H","He","Li","Be","B","C","N","O","F","Ne",
  "Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca",
  "Sc","Ti","V","Cr","Mn","Fe","Co","Ni","Cu","Zn",
  "Ga","Ge","As","Se","Br","Kr","Rb","Sr","Y","Zr",
  "Nb","Mo","Tc","Ru","Rh","Pd","Ag","Cd","In","Sn",
  "Sb","Te","I","Xe","Cs","Ba","La","Ce","Pr","Nd",
  "Pm","Sm","Eu","Gd","Tb","Dy","Ho","Er","Tm","Yb",
  "Lu","Hf","Ta","W","Re","Os","Ir","Pt","Au","Hg",
  "Tl","Pb","Bi","Po","At","Rn","Fr","Ra","Ac","Th",
  "Pa","U","Np","Pu","Am","Cm","Bk","Cf","Es","Fm",
  "Md","No","Lr","Rf","Db","Sg","Bh","Hs","Mt","Ds",
  "Rg","Cn","Fl","Lv","Ts","Og"
]);

// Assign colors to elements (optional, default to grey if not listed)
const elementColors = {
  H:"#FFDDC1", He:"#FFD700", Li:"#B22222", Be:"#00FF00", B:"#FFB6C1",
  C:"#333333", N:"#0000FF", O:"#FF0000", F:"#00FF00", Ne:"#00FFFF",
  Na:"#0000FF", Mg:"#32CD32", Al:"#B0C4DE", Si:"#DAA520", P:"#FFA500",
  S:"#FFFF00", Cl:"#00FF00", Ar:"#00FFFF", K:"#800080", Ca:"#808080",
  Sc:"#87CEFA", Ti:"#B0C4DE", V:"#8B4513", Cr:"#4682B4", Mn:"#9ACD32",
  Fe:"#FF4500", Co:"#FF6347", Ni:"#98FB98", Cu:"#B87333", Zn:"#7CFC00",
  Ga:"#DA70D6", Ge:"#A9A9A9", As:"#FF00FF", Se:"#FFD700", Br:"#A52A2A",
  Kr:"#5F9EA0", Rb:"#FF1493", Sr:"#00FA9A", Y:"#ADFF2F", Zr:"#D2691E",
  Nb:"#C71585", Mo:"#FFA07A", Tc:"#20B2AA", Ru:"#00CED1", Rh:"#4682B4",
  Pd:"#B0E0E6", Ag:"#C0C0C0", Cd:"#FFD700", In:"#DAA520", Sn:"#BDB76B",
  Sb:"#8B0000", Te:"#FF4500", I:"#9400D3", Xe:"#87CEEB", Cs:"#FF00FF",
  Ba:"#00FF7F", La:"#FF4500", Ce:"#DA70D6", Pr:"#FF69B4", Nd:"#FF1493",
  Pm:"#C71585", Sm:"#FF6347", Eu:"#FF8C00", Gd:"#FFD700", Tb:"#ADFF2F",
  Dy:"#00FF7F", Ho:"#32CD32", Er:"#00FA9A", Tm:"#00CED1", Yb:"#4682B4",
  Lu:"#00008B", Hf:"#8B0000", Ta:"#B22222", W:"#A52A2A", Re:"#8B4513",
  Os:"#2F4F4F", Ir:"#000000", Pt:"#E5E4E2", Au:"#FFD700", Hg:"#B0E0E6",
  Tl:"#D2B48C", Pb:"#808080", Bi:"#FF00FF", Po:"#FF4500", At:"#8B008B",
  Rn:"#4169E1", Fr:"#FF1493", Ra:"#00FF7F", Ac:"#FF6347", Th:"#FFD700",
  Pa:"#FF4500", U:"#FFA500", Np:"#FF6347", Pu:"#FF0000", Am:"#FF1493",
  Cm:"#FF69B4", Bk:"#FF4500", Cf:"#FF00FF", Es:"#8B008B", Fm:"#D2691E",
  Md:"#FF6347", No:"#FF0000", Lr:"#FF00FF", Rf:"#8B008B", Db:"#FF6347",
  Sg:"#FF4500", Bh:"#FF00FF", Hs:"#8B008B", Mt:"#FF4500", Ds:"#FF00FF",
  Rg:"#8B008B", Cn:"#FF4500", Fl:"#FF00FF", Lv:"#8B008B", Ts:"#FF4500",
  Og:"#FF00FF"
};


// Helper: gcd and lcm
function gcd(a, b) { a=Math.abs(a); b=Math.abs(b); if(a===0) return b; if(b===0) return a; while(b!==0){let t=b; b=a%b; a=t;} return a; }
function lcm(a,b){return (a*b)/gcd(a,b);}

// Parse formula with validation
function parseFormula(formula){
  let i=0;
  function parseSegment(){
    const counts={};
    while(i<formula.length){
      let ch=formula[i];
      if(ch==='('){
        i++;
        const inner=parseSegment();
        if(formula[i]!==')') throw new Error("Mismatched parentheses");
        i++;
        let num=parseNumber();
        for(let el in inner) counts[el]=(counts[el]||0)+inner[el]*num;
      } else if(ch===')'){ break; }
      else if(/[A-Z]/.test(ch)){
        let el=ch; i++;
        if(/[a-z]/.test(formula[i])) { el+=formula[i]; i++; }
        if(!validElements.has(el)) throw new Error("Invalid element: "+el);
        let num=parseNumber();
        counts[el]=(counts[el]||0)+num;
      } else if(ch===' '||ch==='+'){ i++; }
      else throw new Error("Unexpected char: "+ch);
    }
    return counts;
  }
  function parseNumber(){let start=i; while(/[0-9]/.test(formula[i])) i++; return start===i?1:parseInt(formula.slice(start,i));}
  return parseSegment();
}

// Parse equation
function parseEquation(eq){
  let arrow=eq.match(/(->|=>|=|⇌|<=>)/);
  if(!arrow) throw new Error("Missing arrow");
  let [left,right]=eq.split(arrow[0]);
  let reactants=left.split('+').map(s=>s.trim()).filter(Boolean);
  let products=right.split('+').map(s=>s.trim()).filter(Boolean);
  if(!reactants.length||!products.length) throw new Error("Invalid equation");

  let molecules=reactants.concat(products);
  let maps=molecules.map(m=>parseFormula(m));
  let elements=new Set();
  maps.forEach(m=>Object.keys(m).forEach(el=>elements.add(el)));
  elements=[...elements];

  let matrix=elements.map(el=>maps.map((m,j)=>(m[el]||0)*(j<reactants.length?1:-1)));
  return {reactants,products,matrix};
}

// Solve equation using Gaussian elimination
function solve(matrix){
  let rows=matrix.length,cols=matrix[0].length;
  let A=matrix.map(r=>r.map(x=>({n:x,d:1})));
  function simplify(fr){let g=gcd(fr.n,fr.d); if(fr.d<0) g=-g; return {n:fr.n/g,d:fr.d/g};}
  function add(a,b){return simplify({n:a.n*b.d+b.n*a.d,d:a.d*b.d});}
  function sub(a,b){return simplify({n:a.n*b.d-b.n*a.d,d:a.d*b.d});}
  function mul(a,b){return simplify({n:a.n*b.n,d:a.d*b.d});}
  function div(a,b){return simplify({n:a.n*b.d,d:a.d*b.n});}

  let r=0,pivotCols=[];
  for(let c=0;c<cols&&r<rows;c++){
    let pivot=-1;
    for(let i=r;i<rows;i++) if(A[i][c].n!==0){pivot=i;break;}
    if(pivot===-1) continue;
    [A[r],A[pivot]]=[A[pivot],A[r]];
    let pv=A[r][c];
    for(let j=c;j<cols;j++) A[r][j]=div(A[r][j],pv);
    for(let i=0;i<rows;i++) if(i!==r){let f=A[i][c]; if(f.n!==0) for(let j=c;j<cols;j++) A[i][j]=sub(A[i][j],mul(f,A[r][j]));}
    pivotCols.push(c); r++;
  }
  let freeCols=[...Array(cols).keys()].filter(c=>!pivotCols.includes(c));
  if(!freeCols.length) throw new Error("No solution");
  let sol=Array(cols).fill(null).map(()=>({n:0,d:1}));
  sol[freeCols[freeCols.length-1]]={n:1,d:1};
  for(let pc of pivotCols){
    let prow=A.findIndex(row=>row[pc].n===1 && row[pc].d===1);
    let sum={n:0,d:1};
    for(let fc of freeCols) if(sol[fc].n!==0) sum=add(sum,mul(A[prow][fc],sol[fc]));
    sol[pc]=simplify({n:-sum.n,d:sum.d});
  }
  let den=sol.reduce((a,b)=>lcm(a,b.d),1);
  let ints=sol.map(f=>f.n*(den/f.d));
  if(ints.find(x=>x!==0)<0) ints=ints.map(x=>-x);
  let g=ints.reduce((a,b)=>gcd(a,b),0)||1;
  return ints.map(x=>x/g);
}

// Format formula with colors
function formatFormulaColored(formula){
  return formula.replace(/([A-Z][a-z]?)([0-9]*)/g,(m,el,num)=>{
    let color=elementColors[el]||"#888";
    return `<span style="color:${color}">${el}</span>${num?'<sub>'+num+'</sub>':''}`;
  });
}

// Update preview live
function updatePreview(){
  let input=document.getElementById('input').value;
  document.getElementById('preview').innerHTML="Preview: "+formatFormulaColored(input);
}

// Balance equation and display colored result
function balance(){
  let input=document.getElementById('input').value;
  let out=document.getElementById('output');
  try{
    let {reactants,products,matrix}=parseEquation(input);
    let coeffs=solve(matrix);
    let left=reactants.map((r,i)=>coeffs[i]===1?formatFormulaColored(r):coeffs[i]+" "+formatFormulaColored(r)).join(' + ');
    let right=products.map((p,j)=>coeffs[reactants.length+j]===1?formatFormulaColored(p):coeffs[reactants.length+j]+" "+formatFormulaColored(p)).join(' + ');
    let res=left+" -> "+right;
    out.innerHTML=res;
    addHistory(input,res);
  }catch(e){ out.innerHTML='<span class="error">Error: '+e.message+'</span>'; }
}

// Add to history
function addHistory(input,res){
  let ul=document.getElementById('history');
  let li=document.createElement('li');
  li.innerHTML='<strong>'+input+'</strong><br><span style="font-size:12px;color:#555">'+res+'</span>';
  ul.prepend(li);
}

// Example setter
function setExample(eq){ document.getElementById('input').value=eq; updatePreview(); }

// Clear all
function clearAll(){ document.getElementById('input').value=''; document.getElementById('output').textContent=''; document.getElementById('history').innerHTML=''; updatePreview(); }

// Dark mode toggle
function toggleDarkMode(){ document.body.classList.toggle('dark-mode'); }

// Live preview
document.getElementById('input').addEventListener('input', updatePreview);
updatePreview();






const quotes = [
  // Carl Sagan & Astronomy
  `"Science is a way of thinking much more than it is a body of knowledge." – Carl Sagan`,
  `"Somewhere, something incredible is waiting to be known." – Carl Sagan`,
  `"We are made of star-stuff." – Carl Sagan`,
  `"The cosmos is within us. We are made of star-stuff." – Carl Sagan`,
  `"Exploration is in our nature." – Carl Sagan`,
  
  // Albert Einstein
  `"The important thing is to never stop questioning." – Albert Einstein`,
  `"If we knew what it was we were doing, it would not be called research, would it?" – Albert Einstein`,
  `"Imagination is more important than knowledge." – Albert Einstein`,
  `"Life is like riding a bicycle. To keep your balance you must keep moving." – Albert Einstein`,
  `"Science without religion is lame, religion without science is blind." – Albert Einstein`,
  
  // Neil deGrasse Tyson
  `"The good thing about science is that it's true whether or not you believe in it." – Neil deGrasse Tyson`,
  `"The universe is under no obligation to make sense to you." – Neil deGrasse Tyson`,
  `"Curious that we spend more time congratulating people who have succeeded than encouraging people who have not." – Neil deGrasse Tyson`,
  
  // Physics & Chemistry
  `"Not only is the universe stranger than we think, it is stranger than we can think." – Werner Heisenberg`,
  `"All science is either physics or stamp collecting." – Ernest Rutherford`,
  `"Equipped with his five senses, man explores the universe around him and calls the adventure Science." – Edwin Hubble`,
  `"If you can't explain it simply, you don't understand it well enough." – Richard Feynman`,
  `"Physics is like sex: sure, it may give some practical results, but that's not why we do it." – Richard Feynman`,
  `"Chemistry is necessarily an experimental science." – Michael Faraday`,
  `"Every chemist is at heart a magician." – Anonymous`,
  `"In science, there are no shortcuts to truth." – Karl Popper`,
  
  // Biology & Life Sciences
  `"Nothing in biology makes sense except in the light of evolution." – Theodosius Dobzhansky`,
  `"Biology is the most powerful technology ever created." – Arvind Gupta`,
  `"The art and science of asking questions is the source of all knowledge." – Thomas Berger`,
  `"Research is what I'm doing when I don't know what I'm doing." – Wernher von Braun`,
  `"Life is a process of becoming, a combination of states we have to go through." – Anaïs Nin`,
  
  // General Science & Philosophy
  `"In questions of science, the authority of a thousand is not worth the humble reasoning of a single individual." – Galileo Galilei`,
  `"Look up at the stars and not down at your feet." – Stephen Hawking`,
  `"Science knows no country, because knowledge belongs to humanity." – Louis Pasteur`,
  `"Science is the poetry of reality." – Richard Dawkins`,
  `"Do not worry about your difficulties in mathematics, I assure you mine are greater." – Albert Einstein`,
  `"The important thing in science is not so much to obtain new facts as to discover new ways of thinking about them." – William Lawrence Bragg`,
  `"An investment in knowledge pays the best interest." – Benjamin Franklin`,
  `"Science is organized knowledge. Wisdom is organized life." – Immanuel Kant`,
  `"Science is the great antidote to the poison of enthusiasm and superstition." – Adam Smith`,
  `"The whole of science is nothing more than a refinement of everyday thinking." – Albert Einstein`,
  `"Research is creating new knowledge." – Neil Armstrong`,
  `"Science is a way of trying not to fool yourself." – Richard Feynman`,
  `"Science is the belief in the ignorance of experts." – Richard Feynman`,
  `"Discovery consists of seeing what everybody has seen and thinking what nobody has thought." – Albert Szent-Györgyi`,
  `"Science is what we understand well enough to explain to a computer. Art is everything else." – Donald Knuth`,
  `"Science is a way to call the bluff of those who only pretend to knowledge." – Carl Sagan`,
  `"Science is the acceptance of what works and the rejection of what does not. That needs more courage than we might think." – Jacob Bronowski`,
  
  // Inspirational & Motivational
  `"The important thing is not to stop questioning." – Albert Einstein`,
  `"Curiosity about life in all its aspects, I think, is still the secret of great creative people." – Leo Burnett`,
  `"Science, my lad, is made up of mistakes, but they are mistakes which it is useful to make, because they lead little by little to the truth." – Jules Verne`,
  `"Science is the key to our future, and if you don't believe in science, then you're holding everybody back." – Bill Nye`,
  `"Science is a way of thinking, a way of skeptically interrogating the universe." – Carl Sagan`,
  `"In science, there are no shortcuts to truth." – Karl Popper`,
  `"Every great advance in science has issued from a new audacity of imagination." – John Dewey`,
  `"Science is the engine of prosperity and progress." – Anonymous`,
  `"Science is the great adventure of human intellect." – Neil deGrasse Tyson`,
  `"Science is the attempt to make the chaotic diversity of our sense-experience correspond to a logically uniform system of thought." – Albert Einstein`,
];


const quoteDisplay = document.getElementById('quoteDisplay');

function showRandomQuote() {
  // Fade out
  quoteDisplay.style.opacity = 0;

  // Wait for fade-out before changing text
  setTimeout(() => {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteDisplay.textContent = quotes[randomIndex];
    // Fade in
    quoteDisplay.style.opacity = 1;
  }, 1000); // matches CSS transition duration
}

// Change quote every 6 seconds
setInterval(showRandomQuote, 6000);

// Show a quote immediately on load
showRandomQuote();

