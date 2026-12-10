const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const state = { courses:[], course:null, questions:[], view:'dashboard', exam:null, index:0, answers:{}, checked:{}, flagged:{}, submitted:false, flashIndex:0, flashBack:false, search:'', lectureFilter:'all', bankDifficulty:'all', examDifficulty:'all', lastResult:null, examMeta:{} };
const STORE = 'studydeck-progress-v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];} return b; };
const difficulty = q => (q.difficulty||'Medium').toLowerCase()==='moderate'?'Medium':(q.difficulty||'Medium');
function loadProgress(){try{return JSON.parse(localStorage.getItem(STORE)||'{}')}catch{return {}}}
function saveProgress(data){try{localStorage.setItem(STORE,JSON.stringify(data))}catch(e){console.warn('Could not save progress',e)}}
function emptyProgress(){return {attempts:0,answered:{},best:0,lastScore:null,history:[],questionStats:{},flagged:{}}}
function courseProgress(){const p=loadProgress();return {...emptyProgress(),...(p[state.course.id]||{}),answered:(p[state.course.id]||{}).answered||{},history:(p[state.course.id]||{}).history||[],questionStats:(p[state.course.id]||{}).questionStats||{},flagged:(p[state.course.id]||{}).flagged||{}}}
function updateCourseProgress(fn){const all=loadProgress();all[state.course.id] ||= emptyProgress();fn(all[state.course.id]);saveProgress(all)}
function saveAnswer(id,correct){updateCourseProgress(p=>{p.answered ||= {};p.answered[id]=correct;p.questionStats ||= {};p.questionStats[id] ||= {attempts:0,correct:0,wrong:0};p.questionStats[id].attempts++;p.questionStats[id][correct?'correct':'wrong']++;p.questionStats[id].lastCorrect=correct;p.questionStats[id].lastSeen=new Date().toISOString();});}
function setView(view){state.view=view;state.exam=null;state.submitted=false;$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));render();$('#sidebar').classList.remove('open');}
async function init(){
  try{
    const r=await fetch('content/courses.json');if(!r.ok)throw new Error('Could not load course list');state.courses=await r.json();if(!state.courses.length)throw new Error('No courses are configured yet');
    const sel=$('#courseSelect');sel.innerHTML=state.courses.map(c=>`<option value="${esc(c.id)}">${esc(c.code)} — ${esc(c.name)}</option>`).join('');sel.addEventListener('change',()=>loadCourse(sel.value));
    await loadCourse(state.courses[0].id);$$('.nav-item').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
  }catch(e){$('#viewRoot').innerHTML=`<div class="panel"><h3>Course could not load</h3><p class="muted">${esc(e.message)}. Make sure you open the site through a local web server or GitHub Pages, not by double-clicking index.html.</p></div>`;}
}
function pruneRemovedQuestionProgress(){
  const valid=new Set(state.questions.map(q=>q.id));
  updateCourseProgress(p=>{
    p.answered=Object.fromEntries(Object.entries(p.answered||{}).filter(([id])=>valid.has(id)));
    p.questionStats=Object.fromEntries(Object.entries(p.questionStats||{}).filter(([id])=>valid.has(id)));
    p.flagged=Object.fromEntries(Object.entries(p.flagged||{}).filter(([id])=>valid.has(id)));
  });
}
async function loadCourse(id){const c=state.courses.find(x=>x.id===id);if(!c)return;state.course=c;const r=await fetch(c.questionFile);if(!r.ok)throw new Error(`Could not load question file: ${c.questionFile}`);state.questions=await r.json();pruneRemovedQuestionProgress();$('#courseCode').textContent=c.code;$('#courseTitle').textContent=c.name;$('#courseSelect').value=id;state.view='dashboard';$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view==='dashboard'));render();}
function lectures(){return [...new Set(state.questions.map(q=>q.lecture))]}
function pct(a,b){return b?Math.round(a/b*100):0}
function answerCorrect(q,a){return Array.isArray(q.answer)?Array.isArray(a)&&q.answer.length===a.length&&q.answer.every(x=>a.includes(x)):a===q.answer}
function answerLabel(q,a){return Array.isArray(a)?a.map(x=>q.options[x]).join('; '):(a===undefined?'Not answered':q.options[a])}
function correctLabel(q){return answerLabel(q,q.answer)}
// Concise, student-friendly definitions for common ANAT1009 distractor concepts.
// Definitions use standard A&P knowledge where the lecture slide does not spell out the term.
const conceptGlossary = {
  'gas exchange':'The exchange of oxygen and carbon dioxide between the air in the alveoli and the blood in pulmonary capillaries: oxygen enters the blood and carbon dioxide leaves it to be exhaled.',
  'hemostasis':'The process that stops bleeding. It involves vascular spasm, formation of a platelet plug, and coagulation to create a stabilizing fibrin clot.',
  'fibrinolysis':'The breakdown of a blood clot, mainly by plasmin digesting fibrin, once the clot is no longer needed.',
  'filtration':'Movement of water and small solutes across a membrane because of pressure; in the kidney, blood pressure drives fluid from glomerular capillaries into the nephron.',
  'formed elements':'The cellular components of blood: red blood cells, white blood cells, and platelets.',
  'erythrocytes':'Red blood cells. Their haemoglobin carries most oxygen in the blood and some carbon dioxide.',
  'platelets':'Small cell fragments that adhere at damaged blood vessels, form the initial platelet plug, and support coagulation.',
  'albumin':'The most abundant plasma protein. It helps maintain blood colloid osmotic pressure and transports various substances.',
  'globulins':'A group of plasma proteins that includes antibodies and proteins involved in transport and other functions.',
  'left atrium':'The upper-left chamber of the heart. It receives oxygenated blood from the pulmonary veins and passes it to the left ventricle.',
  'left ventricle':'The lower-left chamber of the heart. It pumps oxygenated blood into the aorta and systemic circulation.',
  'right atrium':'The upper-right chamber of the heart. It receives oxygen-poor blood returning from the body.',
  'right ventricle':'The lower-right chamber of the heart. It pumps oxygen-poor blood to the lungs through the pulmonary trunk.',
  'metabolic acidosis':'A primary decrease in blood bicarbonate, commonly caused by acid accumulation or bicarbonate loss, that lowers blood pH.',
  'metabolic alkalosis':'A primary increase in blood bicarbonate, commonly associated with loss of hydrogen ions (for example, prolonged vomiting), that raises blood pH.',
  'respiratory acidosis':'A primary increase in carbon dioxide from inadequate ventilation. The extra CO₂ shifts the carbonic-acid reaction toward more hydrogen ions and lowers pH.',
  'respiratory alkalosis':'A primary decrease in carbon dioxide, usually from excessive ventilation (hyperventilation), which lowers hydrogen ion concentration and raises pH.',
  'normal acid-base status':'A state in which blood pH is maintained within its narrow normal range, approximately 7.35–7.45.',
  'hyperventilation':'Ventilation that is greater than the body’s carbon dioxide production, causing arterial CO₂ to fall.',
  'hypoventilation':'Ventilation that is insufficient to remove the carbon dioxide produced by the body, causing CO₂ to rise.',
  'bicarbonate':'HCO₃⁻, the major extracellular buffer base. It helps resist changes in blood pH and is regulated by the lungs and kidneys.',
  'pco2':'The partial pressure of carbon dioxide in blood; it reflects the respiratory component of acid–base balance.',
  'dermis':'The connective-tissue layer of the skin beneath the epidermis. It contains blood vessels, nerves, glands, and hair follicles.',
  'hypodermis':'The subcutaneous layer beneath the skin proper, containing loose connective tissue and variable amounts of adipose tissue.',
  'cell membrane':'A selectively permeable phospholipid bilayer with proteins that separates the cell from its surroundings and regulates transport and communication.',
  'cytoplasm':'The contents of a cell between the plasma membrane and nucleus; it includes cytosol and organelles.',
  'ribosome':'A cellular structure that translates messenger RNA to assemble amino acids into proteins.',
  'golgi apparatus':'An organelle that modifies, sorts, and packages proteins and lipids for delivery to specific destinations.',
  'extracellular matrix':'The non-cellular material outside cells, made of substances such as fibres and ground substance that provide support and influence cell behaviour.',
  'simple epithelium':'Epithelium consisting of one cell layer, often suited to diffusion, filtration, secretion, or absorption.',
  'stratified epithelium':'Epithelium consisting of multiple cell layers, generally suited to protection against abrasion.',
  'transitional epithelium':'A stretchable stratified epithelium, especially in the urinary tract, that changes shape as organs fill and empty.',
  'simple':'A tissue arrangement or epithelial classification meaning one cell layer thick.',
  'stratified':'A tissue arrangement or epithelial classification meaning multiple cell layers thick.',
  'widely spaced cells':'A common feature of connective tissue, where cells are separated by abundant extracellular matrix; blood vessels may be present depending on the tissue type.',
  'mineral matrix':'The calcium- and phosphate-rich extracellular material that gives bone its hardness and resistance to compression.',
  'extracellular fluid':'Fluid outside cells, including interstitial fluid and blood plasma; it forms part of the body’s internal environment.',
  'fat storage':'Storage of energy in the form of triglycerides, mainly in adipocytes of adipose tissue.',
  'monosaccharides':'Single sugar units, such as glucose and fructose; they are the basic building blocks of carbohydrates and can be absorbed by the intestine.',
  'amino acids':'The building blocks of proteins. Digestion breaks dietary proteins into amino acids and small peptides for absorption.',
  'fatty acids and glycerol':'Components produced during the digestion of many dietary triglycerides; they are used to rebuild lipids or for energy.',
  'nucleotides':'The building blocks of DNA and RNA. They contain a sugar, phosphate group, and nitrogenous base.',
  'bile':'A fluid made by the liver and stored in the gallbladder. Bile salts emulsify large fat globules into smaller droplets, helping lipid digestion; bile is not a digestive enzyme.',
  'serosa':'The outermost membrane covering many organs in the abdominopelvic cavity; it reduces friction between moving organs.',
  'muscularis externa':'The smooth-muscle layers of much of the digestive tract that mix and propel contents by segmentation and peristalsis.',
  'adventitia':'An outer connective-tissue layer that anchors an organ to surrounding structures, where a serosa is not present.',
  'oral cavity':'The mouth, where food is ingested, mechanically processed, and mixed with saliva; carbohydrate digestion begins here.',
  'stomach':'A muscular digestive organ that stores and mixes food; acid and enzymes begin substantial protein digestion.',
  'large intestine':'The final major part of the digestive tract. It absorbs water and electrolytes and compacts indigestible material into faeces.',
  'villi':'Finger-like projections of the small-intestinal mucosa that greatly increase surface area for nutrient absorption.',
  'glucagon':'A pancreatic hormone released by alpha cells when blood glucose is low; it raises blood glucose, largely by stimulating liver glycogen breakdown and glucose production.',
  'insulin':'A pancreatic hormone released by beta cells when blood glucose rises; it promotes glucose uptake in responsive tissues and storage of nutrients.',
  'melatonin':'A hormone made mainly by the pineal gland that helps coordinate circadian timing and the sleep–wake cycle.',
  'oxytocin':'A hormone released from the posterior pituitary that stimulates uterine contractions during labour and milk ejection during breastfeeding.',
  'adh':'Antidiuretic hormone (vasopressin). It increases water reabsorption by the kidneys, helping conserve body water and concentrate urine.',
  'fsh':'Follicle-stimulating hormone, a pituitary gonadotropin that supports ovarian follicle development and oestrogen production, and sperm production in the testes.',
  'prolactin':'An anterior pituitary hormone that stimulates milk production in the mammary glands.',
  'thyroxine':'T₄, a thyroid hormone that contributes to regulation of metabolic rate, growth, and development.',
  'progesterone':'A steroid hormone that helps prepare and maintain the uterine lining for pregnancy and supports pregnancy.',
  'endocrine glands':'Ductless glands that release hormones into interstitial fluid and then the blood for delivery to target cells.',
  'exocrine glands':'Glands that release their products through ducts onto an epithelial surface or into a lumen, such as sweat or salivary glands.',
  'myometrium':'The thick smooth-muscle layer of the uterus that contracts during menstruation and childbirth.',
  'endometrium':'The inner mucosal lining of the uterus. It changes during the menstrual cycle and is the site of implantation.',
  'perimetrium':'The outer serosal covering of the uterus.',
  'prostate gland':'A male reproductive gland that adds fluid to semen; it lies inferior to the bladder and surrounds part of the urethra.',
  'seminal vesicles':'Paired male accessory glands that contribute fructose-rich fluid and other components to semen.',
  'leydig cells':'Interstitial cells in the testes that produce testosterone in response to luteinizing hormone.',
  'cranial nerves':'Twelve pairs of peripheral nerves that arise from the brain and carry sensory, motor, or mixed information.',
  'spinal nerves':'Thirty-one pairs of peripheral nerves formed from dorsal and ventral roots; they carry sensory and motor information between the spinal cord and body.',
  'oligodendrocyte':'A central nervous system glial cell that forms myelin around segments of multiple axons.',
  'astrocyte':'A star-shaped CNS glial cell that supports neurons, helps regulate the extracellular environment, and contributes to the blood–brain barrier.',
  'ependymal cell':'A glial cell lining the brain ventricles and central canal of the spinal cord; specialised ependymal cells help produce and circulate cerebrospinal fluid.',
  'myelin sheath':'A lipid-rich insulating layer around many axons that speeds action-potential conduction by allowing impulses to jump between nodes of Ranvier.',
  'axon terminal':'The end of an axon where an electrical signal triggers neurotransmitter release into a synapse.',
  'motor (efferent)':'A signal pathway carrying commands away from the central nervous system to an effector such as a muscle or gland.',
  'sensory afferent':'A pathway carrying sensory information from receptors toward the central nervous system.',
  'somatic motor':'The division of the motor nervous system that controls skeletal muscle, generally under voluntary control but also involved in reflexes.',
  'autonomic motor':'The motor division that regulates smooth muscle, cardiac muscle, and glands, largely without conscious control.',
  'sympathetic':'The autonomic division associated with mobilising the body for activity or stress, including increased heart rate and reduced digestive activity.',
  'enteric':'The network of neurons in the gastrointestinal wall that helps regulate digestive movement, secretion, and local blood flow.',
  'ganglia':'Clusters of neuron cell bodies located in the peripheral nervous system.',
  'sensory receptors':'Specialised cells or nerve endings that detect stimuli such as pressure, temperature, chemicals, or light and initiate sensory signals.',
  'autonomic':'The involuntary motor division of the peripheral nervous system that regulates cardiac muscle, smooth muscle, and glands.',
  'action potential':'A rapid, all-or-none change in a cell’s membrane potential that propagates along an excitable membrane, such as a neuron axon.',
  'threshold':'The membrane potential at which enough voltage-gated channels open to trigger an action potential.',
  'refractory period':'The period after an action potential when a neuron cannot fire another action potential or requires a stronger stimulus.',
  'partial action potential':'An action potential is all-or-none; graded potentials can vary in size, but a propagated action potential does not occur at partial amplitude.',
  'potassium leaving':'Efflux of potassium ions from a cell, which generally makes the inside more negative and contributes to repolarisation or hyperpolarisation.',
  'chloride entering':'Influx of chloride ions, which commonly makes the inside of a neuron more negative or stabilises it, producing an inhibitory effect.',
  'hyperpolarization':'A membrane potential becoming more negative than its resting level, making an action potential less likely.',
  'inhibitory postsynaptic potential':'A graded postsynaptic change that moves the membrane potential away from threshold or stabilises it, reducing the likelihood of an action potential.',
  'excitatory postsynaptic potential':'A graded postsynaptic change that moves the membrane potential toward threshold, increasing the likelihood of an action potential.',
  'ependymal cells':'Glial cells lining the brain ventricles and spinal cord central canal; specialised cells contribute to cerebrospinal fluid production and movement.',
  'cerebrospinal fluid':'A clear fluid surrounding the brain and spinal cord that provides buoyancy, cushioning, and a stable chemical environment.',
  'dura mater':'The tough, outermost meningeal layer surrounding the brain and spinal cord.',
  'spinal nerve roots':'Dorsal and ventral roots that connect spinal nerves to the spinal cord; dorsal roots carry sensory input and ventral roots carry motor output.',
  'glutamate':'The major excitatory neurotransmitter in the central nervous system; it commonly increases the likelihood that a postsynaptic neuron will fire.',
  'acetylcholine':'A neurotransmitter used at the neuromuscular junction, by many autonomic neurons, and in several CNS pathways.',
  'dopamine':'A neurotransmitter involved in movement, motivation, reward, and several other brain functions.',
  'pia mater':'The delicate innermost meningeal layer that closely follows the surface of the brain and spinal cord.',
  'arachnoid mater':'The middle meningeal layer; cerebrospinal fluid circulates in the subarachnoid space beneath it.',
  'medulla':'In this course context, the medulla oblongata is the lower part of the brainstem and contains important centres involved in breathing, heart rate, and blood pressure regulation.',
  'choroid plexus':'Specialised tissue in the brain ventricles that produces most cerebrospinal fluid.',
  'perimysium':'The connective-tissue sheath that surrounds a bundle (fascicle) of skeletal muscle fibres.',
  'epimysium':'The dense connective-tissue layer surrounding an entire skeletal muscle.',
  'endomysium':'The delicate connective-tissue layer surrounding an individual muscle fibre.',
  'periosteum':'A vascular connective-tissue membrane covering the external surface of most bones, except at articular surfaces.',
  'sarcolemma':'The plasma membrane of a muscle fibre; it conducts electrical signals along the muscle cell.',
  'actin':'The main protein forming thin filaments in muscle sarcomeres; myosin pulls on actin during contraction.',
  'myosin':'The motor protein forming thick filaments. Its heads bind actin and use ATP to generate force during contraction.',
  'troponin':'A regulatory protein on the thin filament that binds calcium; this shifts tropomyosin and permits actin–myosin interaction.',
  'tropomyosin':'A regulatory protein that lies along actin and blocks myosin-binding sites when a muscle is relaxed.',
  'sarcomere':'The repeating contractile unit of striated muscle, extending from one Z disc to the next.',
  'sarcoplasmic reticulum':'A specialised smooth endoplasmic reticulum in muscle fibres that stores and releases calcium to regulate contraction.',
  'z disc':'A protein structure marking each end of a sarcomere; thin filaments anchor to it.',
  'z-discs':'Protein structures marking the ends of sarcomeres; thin filaments anchor to them.',
  'filament sliding':'The sliding-filament mechanism in which actin and myosin filaments move past one another; the filaments themselves do not shorten.',
  'osteocyte':'A mature bone cell that maintains the bone matrix and helps sense mechanical stress.',
  'osteoblast':'A bone-forming cell that produces and helps mineralise new bone matrix.',
  'osteoclast':'A large cell that breaks down bone matrix during bone resorption.',
  'osteoprogenitor cell':'A stem-like bone cell that can divide and differentiate into osteoblasts.',
  'yellow marrow':'Bone marrow rich in adipose tissue, which primarily stores energy as fat.',
  'red marrow':'Haematopoietic tissue where blood cells are produced.',
  'diaphysis':'The shaft or central elongated portion of a long bone.',
  'epiphysis':'The expanded end of a long bone, which participates in joints and contains mostly spongy bone internally.',
  'axial skeleton':'The bones along the body’s central axis, including the skull, vertebral column, ribs, and sternum.',
  'appendicular skeleton':'The bones of the limbs and the pectoral and pelvic girdles that attach them to the axial skeleton.',
  'shoulder girdle':'The clavicles and scapulae, which connect the upper limbs to the axial skeleton.',
  'pelvic girdle':'The hip bones that attach the lower limbs to the axial skeleton and support the trunk.',
  'vertebral column':'The series of vertebrae forming the backbone; it supports the body and protects the spinal cord.',
  'compact bone':'Dense bone tissue organised into osteons, providing strength and resistance to load.',
  'spongy bone':'Porous bone made of trabeculae; it reduces bone weight and commonly contains red marrow.',
  'blood cell formation':'Haematopoiesis: production of red blood cells, white blood cells, and platelets, mainly in red bone marrow.',
  'nasal cavity':'The air passage behind the nose that filters, warms, and humidifies incoming air and contains olfactory receptors.',
  'warm inspired air':'Air that has been warmed as it passes through the nasal cavity and other conducting passages before reaching the lower respiratory regions.',
  'inspired air':'Air drawn into the respiratory tract during inhalation.',
  'expiration':'Movement of air out of the lungs; quiet expiration is usually passive due to elastic recoil.',
  'inspiration':'Movement of air into the lungs as thoracic volume increases and intrapulmonary pressure falls.',
  'pharynx':'The throat, a muscular passage shared by the respiratory and digestive systems.',
  'larynx':'The voice box, which helps keep the airway open, produces sound, and protects the lower airway during swallowing.',
  'trachea':'The windpipe, a cartilaginous tube that conducts air between the larynx and bronchi.',
  'bronchi':'The two main branches from the trachea that conduct air into the right and left lungs and branch repeatedly.',
  'bronchioles':'Small branching airways within the lungs that regulate airflow; unlike bronchi, they lack cartilage in their walls.',
  'alveoli':'Tiny air sacs where gas exchange occurs across the thin respiratory membrane between air and pulmonary capillary blood.',
  'alveolar macrophages':'Immune cells in the alveoli that engulf inhaled particles and microorganisms.',
  'surfactant':'A substance produced by type II alveolar cells that reduces surface tension, helping prevent alveolar collapse.',
  'olfactory receptor cells':'Sensory neurons in the olfactory epithelium that detect odor molecules.',
  'smooth muscle':'Involuntary, non-striated muscle found in walls of hollow organs and blood vessels.',
  'skeletal muscle':'Usually voluntary, striated muscle attached to bones or other structures that produces movement and stabilises posture.',
  'cardiac muscle':'Involuntary, striated muscle found in the heart; its cells are connected by intercalated discs.',
  'support':'A skeletal function in which bones form a framework that supports soft tissues and provides attachment points for muscles.',
  'protection':'A skeletal function in which bones shield delicate organs, such as the skull protecting the brain and ribs protecting thoracic organs.',
  'mineral and fat storage':'Bones store minerals, especially calcium and phosphate; yellow marrow stores energy as triglycerides.',
  'diaphragm':'The primary muscle of quiet inspiration. When it contracts, it flattens and increases thoracic cavity volume.',
  'peristalsis':'Coordinated waves of smooth-muscle contraction that propel contents through a hollow organ, especially the digestive tract.',
  'segmentation':'Mixing contractions of the intestine that move contents back and forth to improve contact with the absorptive surface.',
  'urine formation':'The kidney process involving glomerular filtration, tubular reabsorption, and tubular secretion to produce urine.',
  'blood pressure regulation':'Control of the force exerted by circulating blood on vessel walls, involving cardiac output, blood-vessel diameter, blood volume, kidneys, and neural and hormonal signals.',
  'hormone production':'Synthesis and release of chemical messengers by endocrine cells or glands; hormones travel to target cells that have the appropriate receptors.',
  'digestion':'Mechanical and chemical breakdown of food into smaller substances that can be absorbed through the digestive tract.',
  'bone formation':'Ossification: the process of producing new bone matrix, primarily through the activity of osteoblasts.',
  'muscle contraction':'Development of tension by muscle fibres. In skeletal muscle, calcium exposes binding sites on actin so myosin can cycle using ATP.',
  'nerve conduction':'Propagation of electrical signals along a neuron, typically through action potentials travelling along the axon.',
  'urine and creatinine':'Urine is the fluid excreted by the kidneys; creatinine is a waste product from muscle creatine metabolism that is filtered by the kidneys and used clinically to assess renal function.',
  'air and carbon dioxide':'Air is the gas mixture entering and leaving the respiratory tract; carbon dioxide is a metabolic waste gas carried in blood to the lungs for exhalation.',
  'water and dissolved solutes':'The liquid portion of a filtered fluid together with small dissolved substances such as ions, glucose, and urea.',
  'water-soluble vitamins':'Vitamins such as vitamin C and the B vitamins that dissolve in water and are generally absorbed into blood; excess amounts are often excreted in urine.',
  'fatty acids':'Molecules released from many dietary fats during digestion; they can be absorbed and used for energy or to build lipids.',
  'glycerol':'A three-carbon alcohol that forms the backbone of triglycerides and can be used in metabolism.',
  'glucose':'A monosaccharide that is a major fuel for cells and a key regulated nutrient in the blood.',
  'glycogen':'A branched storage form of glucose found mainly in liver and skeletal muscle.',
  'melatonin':'A hormone made mainly by the pineal gland that helps coordinate circadian timing and the sleep–wake cycle.',
  'cardiac output':'The volume of blood pumped by one ventricle per minute; it equals heart rate multiplied by stroke volume.',
  'stroke volume':'The volume of blood ejected by one ventricle with each heartbeat.',
  'blood clot':'A mass formed during coagulation in which fibrin stabilises aggregated platelets and trapped blood cells.',
  'coagulation':'The series of reactions that generates thrombin and converts fibrinogen into fibrin to stabilise a blood clot.',
  'platelet plug':'An initial temporary seal at a damaged blood vessel formed when platelets adhere, activate, and aggregate.',
  'vascular spasm':'Constriction of a damaged blood vessel that reduces blood flow and blood loss.',
  'fibrin':'An insoluble protein mesh formed from fibrinogen during coagulation; it strengthens and stabilises a clot.',
  'plasma proteins':'Proteins dissolved in blood plasma, including albumin, globulins, and fibrinogen; they support transport, osmotic balance, and clotting.',
  'capillary exchange':'Movement of fluid and substances between blood and tissues across capillary walls by diffusion, filtration, and reabsorption.',
  'perfusion':'The passage of blood through a tissue’s capillary beds, supplying oxygen and nutrients and removing wastes.',
  'plasma':'The liquid component of blood, consisting mainly of water with dissolved proteins, electrolytes, nutrients, hormones, and wastes.',
  'carbon dioxide':'A waste product of cellular metabolism transported in blood to the lungs; it also participates in regulation of blood pH.',
  'oxygen':'A gas required by most cells for aerobic cellular respiration; it is transported mainly bound to haemoglobin.',
  'cellular respiration':'The set of metabolic pathways by which cells extract energy from nutrients to produce ATP, using oxygen in aerobic pathways.',
  'atp':'Adenosine triphosphate, the cell’s immediately usable energy-transfer molecule.',
  'electrolytes':'Ions dissolved in body fluids, such as sodium, potassium, calcium, and chloride, that support fluid balance, electrical activity, and other functions.',
  'thermoregulation':'Control of body temperature through mechanisms such as sweating, shivering, and changes in skin blood flow.',
  'immune response':'The coordinated activity of immune cells and molecules that recognises and responds to pathogens or other foreign material.',
  'lymph':'Interstitial fluid that has entered lymphatic vessels; it is eventually returned to the bloodstream.',
  'lymph nodes':'Small lymphatic organs that filter lymph and provide sites where immune cells encounter antigens.',
  'thymus':'A lymphatic organ in which T lymphocytes mature, especially during childhood.',
  'spleen':'A lymphatic organ that filters blood, removes aged red blood cells, and supports immune responses to blood-borne antigens.',
  'interstitial fluid':'Fluid in the spaces between tissue cells, formed from blood plasma filtered out of capillaries.',
  'adipose tissue':'Connective tissue specialised for energy storage as triglycerides, insulation, and cushioning.',
  'mitochondria':'Organelles that produce most cellular ATP during aerobic respiration and have roles in metabolism and cell signalling.',
  'chromosome':'A DNA molecule packaged with proteins that carries genetic information.',
  'dna':'Deoxyribonucleic acid, the molecule that stores hereditary genetic information.',
  'protein synthesis':'The process of making proteins, involving transcription of DNA into RNA and translation of mRNA by ribosomes.',
  'reabsorption':'Movement of substances from the nephron tubule back into the blood; it returns useful water and solutes to the body.',
  'secretion':'Movement of substances from the blood into the nephron tubule for elimination in urine.',
  'glomerulus':'A tuft of capillaries in the renal corpuscle where blood plasma is filtered into the glomerular capsule.',
  'nephron':'The functional unit of the kidney, consisting of a renal corpuscle and tubule that filters blood and modifies the filtrate.',
  'alveolus':'A tiny air sac in the lung where oxygen and carbon dioxide are exchanged with pulmonary capillary blood.',
  'homeostasis':'Maintenance of a relatively stable internal environment through coordinated sensors, control centres, and effectors.',
  'negative feedback':'A control mechanism in which a response opposes the initial change, helping return a variable toward its set point.',
  'positive feedback':'A control mechanism in which a response amplifies the initial change until a specific outcome ends the cycle.',
  'sagittal':'A plane that divides the body into left and right portions; a midsagittal plane divides it into equal halves.',
  'frontal':'A plane that divides the body into anterior (front) and posterior (back) portions; also called the coronal plane.',
  'transverse':'A horizontal plane that divides the body into superior (upper) and inferior (lower) portions.',
  'distal':'Farther from the point of attachment or origin of a structure.',
  'inferior':'Toward the feet or lower part of the body; below another structure.',
  'superficial':'Closer to or at the body surface.',
  'anatomy':'The study of body structures, including their form, location, and relationships.',
  'cell':'The basic structural and functional unit of living organisms.',
  'molecule':'Two or more atoms chemically bonded together; molecules include water, glucose, and proteins.',
  'tissue':'A group of similar cells and their surrounding material working together to perform a function.',
  'organ':'A structure made of two or more tissue types working together to perform specific functions.',
  'organ system':'A group of organs that work together to carry out major body functions.',
  'organism':'An individual living being; in this context, the whole human body.',
  'anatomical position':'The standard reference posture: standing upright, facing forward, arms at the sides, palms facing forward, and feet directed forward.',
  'homeostatic control':'Regulation that keeps internal conditions within a suitable range despite internal or external changes.',
  'positive feedback':'A control mechanism in which a response amplifies the initial change until a specific outcome ends the cycle.',
  'negative feedback':'A control mechanism in which a response opposes the initial change, helping return a variable toward its set point.',
  'anterior':'Toward the front of the body.',
  'posterior':'Toward the back of the body.',
  'left and right':'The two sides of the body, used to describe location relative to the midline.',
  'superior':'Toward the head or upper part of the body; above another structure.',
  'medial':'Toward the midline of the body.',
  'lateral':'Away from the midline of the body.',
  'physiology':'The study of how body parts function and how they work together.',
  'endocrine communication':'Hormonal signalling in which endocrine cells release hormones into the blood to act on target cells, often with a slower onset and longer-lasting effect than neural signalling.',
  'target cells':'Cells that possess receptors for a particular hormone or signalling molecule and can therefore respond to it.',
  'hormone receptors':'Proteins on the cell surface or inside cells that bind specific hormones and initiate a response.',
  'direct cell contact':'A form of local signalling in which neighbouring cells communicate through direct physical connections or membrane-bound signals.',
  'intracellular':'Located or occurring inside a cell.',
  'extracellular':'Located or occurring outside a cell.',
  'acidic':'Having a pH below 7; in body fluids, pH is assessed on a scale and normal blood is slightly alkaline.',
  'alkaline':'Having a pH above 7; normal arterial blood is slightly alkaline.',
  'nervous communication':'Rapid signalling using electrical impulses in neurons and neurotransmitters at synapses; effects are often targeted and relatively brief.',
  'thermoregulation':'Control of body temperature through mechanisms such as sweating, shivering, and changes in skin blood flow.',
  'urine formation':'The formation of urine by filtration, reabsorption, and secretion in the kidneys.'
};
function conceptMeaning(q, option){
  const raw=String(option||'').trim(), key=raw.toLowerCase().replace(/[.!?]+$/,'');
  if(conceptGlossary[key]) return conceptGlossary[key];
  // Explain combinations by defining their component concepts when possible.
  const parts=raw.split(/,\s*|\s+and\s+/i).map(x=>x.trim()).filter(Boolean);
  if(parts.length>1){
    const defs=parts.map(x=>{const k=x.toLowerCase();return conceptGlossary[k]?`${x}: ${conceptGlossary[k]}`:null;}).filter(Boolean);
    if(defs.length) return defs.join(' ');
  }
  // Recognise common named processes/structures embedded in longer answer choices.
  const keys=Object.keys(conceptGlossary).sort((a,b)=>b.length-a.length);
  const hits=keys.filter(k=>key.includes(k));
  if(hits.length) return hits.slice(0,2).map(k=>conceptGlossary[k]).join(' ');
  if(/only|always|never|all |none |permanently|directly|necessarily|must /.test(key))
    return `This is a proposed statement about ${q.topic.toLowerCase()}. In plain language, it claims that ${raw.charAt(0).toLowerCase()+raw.slice(1)}. It is describing a proposed mechanism or function rather than naming a separate structure; check whether that mechanism is actually how the body works.`;
  return `This option names or describes “${raw}.” In this question, treat it as a separate anatomical structure, physiological process, or proposed function and compare what it actually does with the specific process being asked about.`;
}
function rationale(q,i){
  const isCorrect=Array.isArray(q.answer)?q.answer.includes(i):q.answer===i;
  if(isCorrect)return `Correct. ${q.explanation}`;
  const correct=Array.isArray(q.answer)?q.answer.map(n=>q.options[n]).join('; '):q.options[q.answer];
  const meaning=conceptMeaning(q,q.options[i]);
  return `What it means: ${meaning}\n\nWhy it is not correct here: The question asks, “${q.prompt}” This option describes a different concept or function rather than answering that specific question. The correct answer is “${correct}.” The key distinction is: ${q.explanation}`;
}
function render(){const root=$('#viewRoot');if(!state.course)return;if(state.view==='dashboard')root.innerHTML=dashboard();if(state.view==='practice')root.innerHTML=practiceHome();if(state.view==='bank')root.innerHTML=bankHome();if(state.view==='flashcards')root.innerHTML=flashcards();if(state.view==='progress')root.innerHTML=progressHome();bindView();}
function dashboard(){const p=courseProgress(),total=state.questions.length,done=Object.keys(p.answered).length,correct=Object.values(p.answered).filter(Boolean).length,wrong=done-correct,weak=lectureStats(p).filter(x=>x.answered).sort((a,b)=>a.accuracy-b.accuracy).slice(0,3);return `
<div class="page-head"><div><div class="eyebrow2">YOUR STUDY SPACE</div><h1>Welcome back.</h1><p>Build confidence one lecture at a time. Focus on the areas that need the most work.</p></div><button class="btn" data-nav="practice">Build a practice exam →</button></div>
<div class="grid stats"><div class="stat-card"><div class="stat-label">QUESTIONS AVAILABLE</div><div class="stat-value">${total}</div><div class="stat-note">Across ${lectures().length} lecture groups</div></div><div class="stat-card"><div class="stat-label">QUESTIONS ANSWERED</div><div class="stat-value">${done}</div><div class="stat-note">${pct(done,total)}% of the bank attempted</div></div><div class="stat-card"><div class="stat-label">LATEST ACCURACY</div><div class="stat-value">${done?pct(correct,done)+'%':'—'}</div><div class="stat-note">${wrong} questions currently marked for review</div></div><div class="stat-card"><div class="stat-label">EXAM SESSIONS</div><div class="stat-value">${p.attempts||0}</div><div class="stat-note">Best session: ${p.best||0}%</div></div></div>
<div class="grid dashboard-grid"><section class="panel"><div class="panel-head"><div><h3>Priority revision</h3><div class="panel-sub">Lowest accuracy by lecture, based on your latest answers</div></div><button class="btn ghost" data-nav="progress">Full analytics →</button></div>${weak.length?weak.map(x=>`<div class="lecture-row"><div class="lecture-meta"><strong>${esc(x.lecture)}</strong><small>${x.correct}/${x.answered} correct · ${x.answered} attempted</small><div class="bar"><i style="width:${x.accuracy}%"></i></div></div><span class="lecture-count">${x.accuracy}%</span><button class="btn ghost" data-lecture="${esc(x.lecture)}">Practise</button></div>`).join(''):'<div class="empty"><strong>Your analytics will appear here</strong>Answer a few questions to identify your strongest and weakest lectures.</div>'}<div class="quick-actions" style="margin-top:16px"><button class="quick-action" data-action="retry-wrong"><span class="qa-icon">↻</span><b>Retry incorrect</b><small>${wrong} questions to revisit</small></button><button class="quick-action" data-action="retry-flagged"><span class="qa-icon">⚑</span><b>Review flagged</b><small>${Object.values(p.flagged).filter(Boolean).length} saved for later</small></button></div></section>
<section class="panel"><div class="panel-head"><div><h3>Quick study tools</h3><div class="panel-sub">Choose how you want to learn</div></div></div><div class="quick-actions"><button class="quick-action" data-nav="practice"><span class="qa-icon">▤</span><b>Practice exam</b><small>Filter by difficulty and lecture</small></button><button class="quick-action" data-nav="flashcards"><span class="qa-icon">▣</span><b>Flashcards</b><small>Recall key concepts</small></button><button class="quick-action" data-nav="bank"><span class="qa-icon">☷</span><b>Question bank</b><small>Search and filter questions</small></button><button class="quick-action" data-nav="progress"><span class="qa-icon">◷</span><b>Progress</b><small>See accuracy and weak areas</small></button></div><div class="notice"><strong>Progress stays on this device.</strong> Use Export progress on the analytics page to keep a backup or transfer your results.</div></section></div>`;}
function difficultyOptions(selected='all'){return `<option value="all" ${selected==='all'?'selected':''}>All difficulties</option><option value="Easy" ${selected==='Easy'?'selected':''}>Easy only</option><option value="Medium" ${selected==='Medium'?'selected':''}>Medium only</option><option value="Hard" ${selected==='Hard'?'selected':''}>Hard only</option>`}
function practiceHome(){return `<div class="page-head"><div><div class="eyebrow2">PRACTICE MODE</div><h1>Build an exam</h1><p>Choose a lecture, difficulty and question count, or take the full exam simulation based on your course blueprint.</p></div></div><section class="panel"><div class="panel-head"><div><h3>110-question exam simulation</h3><div class="panel-sub">Exact professor blueprint · mixed topics · no answer feedback until submission</div></div><span class="tag">110 QUESTIONS</span></div><div class="filter-summary">Pre-tested material: 35 questions · New material: 75 questions. The exam is assembled to the category counts in your blueprint.</div><div class="toolbar" style="margin-top:13px;margin-bottom:0"><button class="btn" data-action="build-blueprint-exam">Start 110-question exam →</button></div><div class="notice">This mode is designed to simulate the exam: answers stay hidden while you work, you can move between questions, and the answer key with core concepts appears after you submit.</div></section><section class="panel" style="margin-top:16px"><div class="panel-head"><div><h3>Custom practice</h3><div class="panel-sub">Choose a lecture, difficulty and question count. Immediate feedback remains available here.</div></div></div><div class="toolbar"><select class="field" id="examLecture"><option value="all">All lectures · mixed exam</option>${lectures().map(l=>`<option value="${esc(l)}">${esc(l)}</option>`).join('')}</select><select class="field" id="examDifficulty">${difficultyOptions(state.examDifficulty)}</select><select class="field" id="examCount"><option value="10">10 questions</option><option value="20">20 questions</option><option value="30">30 questions</option><option value="all">All matching questions</option></select><select class="field" id="examMode"><option value="random">Random selection</option><option value="ordered">Lecture order</option></select><button class="btn secondary" data-action="build-exam">Begin practice →</button></div><div class="filter-summary" id="examAvailable">${state.questions.filter(q=>state.examDifficulty==='all'||difficulty(q)===state.examDifficulty).length} questions match this difficulty.</div></section><div class="grid lecture-grid" style="margin-top:17px">${lectures().map((l,i)=>{const n=state.questions.filter(q=>q.lecture===l).length;return `<article class="lecture-card" data-start-lecture="${esc(l)}"><div class="card-bottom"><span class="tag">LECTURE ${String(i+1).padStart(2,'0')}</span><span>${n} Qs</span></div><h3 style="margin-top:13px">${esc(l)}</h3><p>Focused practice using questions sourced from this lecture.</p><div class="card-bottom"><span>Open practice</span><span>→</span></div></article>`}).join('')}</div>`;}
function bankHome(){const q=state.questions.filter(x=>(state.lectureFilter==='all'||x.lecture===state.lectureFilter)&&(state.bankDifficulty==='all'||difficulty(x)===state.bankDifficulty)&&(`${x.prompt} ${x.topic} ${x.lecture}`).toLowerCase().includes(state.search.toLowerCase()));return `<div class="page-head"><div><div class="eyebrow2">CONTENT LIBRARY</div><h1>Question bank</h1><p>Browse the editable question set by lecture, difficulty, topic or keyword.</p></div><span class="tag">${q.length} QUESTIONS</span></div><div class="toolbar"><input class="field search" id="bankSearch" placeholder="Search questions or topics…" value="${esc(state.search)}"><select class="field" id="bankLecture"><option value="all">All lectures</option>${lectures().map(l=>`<option value="${esc(l)}" ${state.lectureFilter===l?'selected':''}>${esc(l)}</option>`).join('')}</select><select class="field" id="bankDifficulty">${difficultyOptions(state.bankDifficulty)}</select></div><div class="grid lecture-grid">${lectures().filter(l=>state.lectureFilter==='all'||state.lectureFilter===l).map((l,i)=>{const items=q.filter(x=>x.lecture===l);return `<article class="lecture-card" data-start-lecture="${esc(l)}"><span class="tag">${items.length} MATCHING QUESTIONS</span><h3 style="margin-top:12px">${esc(l)}</h3><p>${[...new Set(items.map(x=>x.topic))].slice(0,3).map(esc).join(' · ')||'No matching questions'}</p><div class="card-bottom"><span>Start focused practice</span><span>→</span></div></article>`}).join('')}</div>${q.length?`<section class="panel" style="margin-top:17px"><div class="panel-head"><h3>Question preview</h3><span class="panel-sub">Showing up to 12 matches</span></div>${q.slice(0,12).map((x,i)=>`<div class="lecture-row"><div class="lecture-icon">Q${i+1}</div><div class="lecture-meta"><strong>${esc(x.prompt)}</strong><small>${esc(x.lecture)} · ${esc(x.topic)} · ${esc(difficulty(x))}</small></div><span class="tag">${esc(x.type==='multi'?'SATA':'MCQ')}</span></div>`).join('')}</section>`:'<div class="empty"><strong>No matching questions</strong>Try another search term or filter.</div>'}`;}
function flashcards(){const cards=state.questions;if(!cards.length)return '<div class="empty">No questions available.</div>';const q=cards[state.flashIndex%cards.length],answer=correctLabel(q);return `<div class="page-head"><div><div class="eyebrow2">ACTIVE RECALL</div><h1>Flashcards</h1><p>Test recall, then flip to reveal the answer and explanation.</p></div><span class="tag">${state.flashIndex+1} / ${cards.length}</span></div><div class="flashcard-wrap"><div class="flashcard" id="flashCard"><div class="side-label">${state.flashBack?'ANSWER':'QUESTION'} · ${esc(q.lecture)} · ${esc(difficulty(q))}</div>${state.flashBack?`<h2>${esc(answer)}</h2><p class="muted" style="line-height:1.6;max-width:520px">${esc(q.explanation)}</p>`:`<h2>${esc(q.prompt)}</h2>`}<div class="hint">Click card to ${state.flashBack?'see question':'reveal answer'}</div></div><div class="flash-controls"><button class="btn secondary" data-action="flash-prev">← Previous</button><button class="btn" data-action="flash-flip">${state.flashBack?'Show question':'Flip card'}</button><button class="btn secondary" data-action="flash-next">Next →</button></div></div>`;}
function lectureStats(p){return lectures().map(l=>{const qs=state.questions.filter(q=>q.lecture===l),attempted=qs.filter(q=>q.id in p.answered),correct=attempted.filter(q=>p.answered[q.id]).length;return {lecture:l,total:qs.length,answered:attempted.length,correct,accuracy:pct(correct,attempted.length)}})}
function progressHome(){const p=courseProgress(),entries=Object.entries(p.answered),correct=entries.filter(x=>x[1]).length,wrong=entries.filter(x=>!x[1]).length,flagged=state.questions.filter(q=>p.flagged[q.id]),wrongQs=state.questions.filter(q=>p.answered[q.id]===false),byDiff=['Easy','Medium','Hard'].map(d=>{const qs=state.questions.filter(q=>difficulty(q)===d),seen=qs.filter(q=>q.id in p.answered),ok=seen.filter(q=>p.answered[q.id]).length;return {d,total:qs.length,seen:seen.length,ok,acc:pct(ok,seen.length)}}),weak=lectureStats(p).filter(x=>x.answered).sort((a,b)=>a.accuracy-b.accuracy);return `<div class="page-head"><div><div class="eyebrow2">YOUR ACTIVITY</div><h1>My progress</h1><p>Results are stored in this browser. Export a backup before switching devices or clearing browser data.</p></div><div class="answer-actions"><button class="btn secondary" data-action="export-progress">Export progress</button><button class="btn secondary" data-action="import-progress">Import backup</button><input type="file" id="importProgressFile" accept="application/json,.json" hidden><button class="btn secondary" data-action="reset-progress">Reset progress</button></div></div><div class="grid stats"><div class="stat-card"><div class="stat-label">ANSWERED</div><div class="stat-value">${entries.length}</div><div class="stat-note">of ${state.questions.length} available</div></div><div class="stat-card"><div class="stat-label">CORRECT</div><div class="stat-value">${correct}</div><div class="stat-note">${wrong} currently incorrect</div></div><div class="stat-card"><div class="stat-label">ACCURACY</div><div class="stat-value">${entries.length?pct(correct,entries.length)+'%':'—'}</div><div class="stat-note">Latest result per question</div></div><div class="stat-card"><div class="stat-label">FLAGGED</div><div class="stat-value">${flagged.length}</div><div class="stat-note">Saved for later review</div></div></div>
<div class="grid dashboard-grid"><section class="panel"><div class="panel-head"><div><h3>Accuracy by difficulty</h3><div class="panel-sub">Based on your latest answer for each question</div></div></div>${byDiff.map(x=>`<div class="lecture-row"><div class="lecture-meta"><strong>${x.d}</strong><small>${x.ok}/${x.seen} correct · ${x.seen} attempted · ${x.total} available</small><div class="bar"><i style="width:${x.acc}%"></i></div></div><span class="lecture-count">${x.seen?x.acc+'%':'—'}</span></div>`).join('')}</section><section class="panel"><div class="panel-head"><div><h3>Targeted revision</h3><div class="panel-sub">Start a session using saved results</div></div></div><div class="quick-actions"><button class="quick-action" data-action="retry-wrong"><span class="qa-icon">↻</span><b>Retry incorrect</b><small>${wrongQs.length} questions</small></button><button class="quick-action" data-action="retry-flagged"><span class="qa-icon">⚑</span><b>Review flagged</b><small>${flagged.length} questions</small></button></div><div class="notice">A question is considered incorrect until you answer it correctly in a later practice session.</div></section></div>
<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h3>Progress by lecture</h3><div class="panel-sub">Weakest topics appear first</div></div></div>${weak.length?weak.map(x=>`<div class="lecture-row"><div class="lecture-meta"><strong>${esc(x.lecture)}</strong><small>${x.correct}/${x.answered} correct · ${x.answered}/${x.total} attempted</small><div class="bar"><i style="width:${x.accuracy}%"></i></div></div><span class="lecture-count">${x.accuracy}% accuracy</span><button class="btn ghost" data-lecture="${esc(x.lecture)}">Practise</button></div>`).join(''):'<div class="empty">Answer some questions to see your lecture-level analytics.</div>'}</section>
<section class="panel" style="margin-top:16px"><div class="panel-head"><div><h3>Recent practice sessions</h3><div class="panel-sub">Your last 8 completed sessions</div></div></div>${p.history.length?[...p.history].reverse().slice(0,8).map(h=>`<div class="lecture-row"><div class="lecture-meta"><strong>${esc(h.label||'Practice session')}</strong><small>${new Date(h.date).toLocaleString()} · ${h.correct}/${h.total} correct</small></div><b>${pct(h.correct,h.total)}%</b></div>`).join(''):'<div class="empty">Completed session history will appear here.</div>'}</section>`;}
const EXAM_BLUEPRINT = [
  {label:'Introduction', lectures:['Introduction'], count:5},
  {label:'Tissues, skin & membranes', lectures:['Cells & Tissues'], count:4},
  {label:'Skeletal + Muscular', lectures:['Skeletal System','Muscular System'], count:6},
  {label:'Nervous', lectures:['Nervous System — Part 1','Nervous System — Part 2'], count:11},
  {label:'Respiratory + Acid-Base', lectures:['Respiratory System','Acid-Base Balance'], count:9},
  {label:'Cardiovascular', lectures:['Cardiovascular System'], count:21},
  {label:'Lymphatic', lectures:['Lymphatic System'], count:7},
  {label:'Endocrine', lectures:['Endocrine System'], count:14},
  {label:'Digestive', lectures:['Digestive System'], count:13},
  {label:'Urinary', lectures:['Urinary System'], count:7},
  {label:'Reproductive', lectures:['Reproductive Systems'], count:13}
];
function pickAcrossTopics(pool,count){
  const buckets=new Map();
  pool.forEach(q=>{const key=`${q.lecture}::${q.topic||'General'}`;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(q);});
  const groups=shuffle([...buckets.values()].map(shuffle));const picked=[];
  while(picked.length<count){let added=false;for(const bucket of groups){if(bucket.length){picked.push(bucket.pop());added=true;if(picked.length===count)break;}}if(!added)break;}
  return picked;
}
function buildBlueprintExam(){
  const selected=[];const breakdown=[];
  for(const category of EXAM_BLUEPRINT){const pool=state.questions.filter(q=>category.lectures.includes(q.lecture));if(pool.length<category.count){alert(`${category.label} needs ${category.count} questions, but only ${pool.length} are available. The exam was not started.`);return;}const picked=pickAcrossTopics(pool,category.count);selected.push(...picked);breakdown.push({label:category.label,count:category.count,lectures:category.lectures});}
  if(selected.length!==110){alert(`Blueprint error: expected 110 questions, assembled ${selected.length}.`);return;}
  startExam(shuffle(selected),{label:'110-question blueprint exam',difficulty:'All difficulties',blueprint:true,categories:breakdown});
}
function blueprintCategory(q){return EXAM_BLUEPRINT.find(c=>c.lectures.includes(q.lecture))?.label||q.lecture;}
function startExam(list,meta={}){if(!list.length){alert('No questions match those filters. Choose another lecture or difficulty.');return;}state.exam=list;state.index=0;state.answers={};state.checked={};state.submitted=false;state.examMeta=meta;state.flagged=courseProgress().flagged;renderExam();}
function checkCurrentAnswer(){const q=state.exam[state.index];if(state.answers[q.id]===undefined||(Array.isArray(state.answers[q.id])&&!state.answers[q.id].length))return;state.checked[q.id]=true;saveAnswer(q.id,answerCorrect(q,state.answers[q.id]));renderExam();}
function toggleFlag(id){updateCourseProgress(p=>{p.flagged ||= {};p.flagged[id]=!p.flagged[id]});state.flagged=courseProgress().flagged;}
function renderExam(){const root=$('#viewRoot');if(!state.exam)return;const q=state.exam[state.index],answer=state.answers[q.id],checked=!!state.checked[q.id],correct=answerCorrect(q,answer),answered=Object.keys(state.answers).filter(id=>state.answers[id]!==undefined&&( !Array.isArray(state.answers[id])||state.answers[id].length)).length,right=correctLabel(q),yours=answerLabel(q,answer),isFlagged=!!courseProgress().flagged[q.id],blind=!!state.examMeta.blueprint;root.innerHTML=`<div class="page-head"><div><div class="eyebrow2">${blind?'EXAM SIMULATION · ANSWERS HIDDEN':'PRACTICE MODE · IMMEDIATE FEEDBACK'}</div><h1>${state.exam.length}-question ${blind?'exam':'practice'}</h1><p>${esc(state.course.code)} · ${state.exam.length} selected questions · ${esc(state.examMeta.difficulty||'All difficulties')}</p></div><button class="btn secondary" data-action="exit-exam">Exit ${blind?'exam':'practice'}</button></div><div class="exam-layout"><section class="exam-main"><div class="exam-top"><span>QUESTION ${state.index+1} OF ${state.exam.length}</span><span>${answered} ANSWERED</span></div><div class="progress-line"><i style="width:${pct(state.index+1,state.exam.length)}%"></i></div><div class="q-number">${blind?esc(blueprintCategory(q)+' · '):''}${esc(q.lecture)} · ${esc(q.topic)} · ${esc(difficulty(q))}</div><div class="q-prompt">${esc(q.prompt)}</div><div class="tiny muted" style="margin-bottom:12px">${q.type==='multi'?'Select all that apply.':'Select one answer.'}</div><div class="options">${q.options.map((o,i)=>{const selected=Array.isArray(answer)?answer.includes(i):answer===i,isRight=Array.isArray(q.answer)?q.answer.includes(i):q.answer===i;let cls=selected?'selected':'';if(!blind&&checked&&isRight)cls+=' correct-option';else if(!blind&&checked&&selected&&!isRight)cls+=' incorrect-option';return `<label class="option ${cls}"><input type="${q.type==='multi'?'checkbox':'radio'}" name="answer" value="${i}" ${selected?'checked':''} ${!blind&&checked?'disabled':''}> <span><b>${String.fromCharCode(65+i)}.</b> ${esc(o)}</span>${!blind&&checked&&isRight?'<strong class="option-mark">✓ Correct</strong>':!blind&&checked&&selected&&!isRight?'<strong class="option-mark">✕ Your choice</strong>':''}</label>`}).join('')}</div>${!blind&&checked?`<div class="feedback ${correct?'correct':'incorrect'}"><div class="feedback-title">${correct?'✓ Correct answer':'✕ Not quite — let’s review'}</div><p><b>Correct answer:</b> ${esc(right)}</p><p><b>Core concept:</b> ${esc(q.explanation)}</p>${q.source?`<p class="tiny"><b>Lecture source:</b> ${esc(q.source.file)}, slide/page ${esc(q.source.page)}</p>`:''}</div>`:''}<div class="exam-controls"><button class="btn secondary" data-action="prev-q" ${state.index===0?'disabled':''}>← Previous</button><div class="answer-actions"><button class="btn secondary" data-action="toggle-flag">${isFlagged?'⚑ Flagged':'⚐ Mark for review'}</button>${!blind&&!checked?`<button class="btn" data-action="check-answer" ${answer===undefined||(Array.isArray(answer)&&!answer.length)?'disabled':''}>Submit answer</button>`:''}${state.index===state.exam.length-1?`<button class="btn" data-action="submit-exam">${blind?'Submit exam':'Finish practice'}</button>`:`<button class="btn ${blind?'':'secondary'}" data-action="next-q">Next question →</button>`}</div></div>${blind?'<p class="tiny muted" style="margin-top:12px">Exam mode: correct answers and explanations remain hidden until you submit. You can return to any question before finishing.</p>':!checked?'<p class="tiny muted" style="margin-top:12px">Submit your answer to reveal the correct answer and the core concept. You can navigate between questions before checking.</p>':''}</section><aside class="exam-sidebar"><h3 style="font:800 13px Manrope;margin:0">Question navigator</h3><p class="tiny muted">${blind?'Blue = answered · grey = unanswered · flag = revisit.':'Green = correct · red = incorrect · grey = unanswered · flag = revisit.'}</p><div class="question-nav">${state.exam.map((x,i)=>{const done=!!state.checked[x.id],hasAnswer=state.answers[x.id]!==undefined&&(!Array.isArray(state.answers[x.id])||state.answers[x.id].length>0),ok=done&&answerCorrect(x,state.answers[x.id]);return `<button class="q-jump ${i===state.index?'current':''} ${blind?(hasAnswer?'answered':'') : done?(ok?'checked':'wrong'):' ' } ${courseProgress().flagged[x.id]?'flagged':''}" data-jump="${i}" title="Question ${i+1}: ${hasAnswer?'Answered':'Unanswered'}">${i+1}</button>`}).join('')}</div><div class="notice" style="margin-top:17px">${blind?'You can change answers until the exam is submitted.':'Checked answers are locked for this session. Incorrect questions are saved to your review list.'}</div></aside></div>`;bindView();}
function submitExam(){state.submitted=true;let correct=0,attempted=0;state.exam.forEach(q=>{const a=state.answers[q.id],hasAnswer=a!==undefined&&(!Array.isArray(a)||a.length>0);if(hasAnswer){const ok=answerCorrect(q,a);if(ok)correct++;attempted++;if(state.examMeta.blueprint||!state.checked[q.id])saveAnswer(q.id,ok);}});const score=pct(correct,state.exam.length);updateCourseProgress(p=>{p.attempts=(p.attempts||0)+1;p.lastScore=score;p.best=Math.max(p.best||0,score);p.history ||= [];p.history.push({date:new Date().toISOString(),correct,total:state.exam.length,attempted,label:state.examMeta.label||'Practice session',difficulty:state.examMeta.difficulty||'All difficulties'});p.history=p.history.slice(-30);});state.lastResult={correct,total:state.exam.length,attempted};renderResults();}
function renderResults(){const {correct,total,attempted}=state.lastResult;const categorySummary=state.examMeta.blueprint?EXAM_BLUEPRINT.map(c=>{const items=state.exam.filter(q=>c.lectures.includes(q.lecture));const ok=items.filter(q=>state.answers[q.id]!==undefined&&(!Array.isArray(state.answers[q.id])||state.answers[q.id].length>0)&&answerCorrect(q,state.answers[q.id])).length;const tried=items.filter(q=>state.answers[q.id]!==undefined&&(!Array.isArray(state.answers[q.id])||state.answers[q.id].length>0)).length;return `<div class="lecture-row"><div class="lecture-meta"><strong>${esc(c.label)}</strong><small>${ok}/${c.count} correct · ${tried}/${c.count} answered</small><div class="bar"><i style="width:${pct(ok,c.count)}%"></i></div></div><b>${pct(ok,c.count)}%</b></div>`}).join(''):'';$('#viewRoot').innerHTML=`<div class="page-head"><div><div class="eyebrow2">EXAM COMPLETE</div><h1>Your results</h1><p>Review the correct answers, core concepts and lecture sources below.</p></div><button class="btn" data-action="back-practice">New practice exam</button></div><div class="results-hero"><div class="tiny" style="letter-spacing:1.4px">YOUR SCORE</div><div class="score">${pct(correct,total)}%</div><p>${correct} correct out of ${total} questions · ${total-correct} unanswered or incorrect · ${attempted} attempted</p></div>${state.examMeta.blueprint?`<div class="panel" style="margin-bottom:16px"><div class="panel-head"><h3>Blueprint category breakdown</h3><span class="panel-sub">Exact exam category quotas</span></div>${categorySummary}</div>`:''}<div class="panel" style="margin-bottom:16px"><div class="panel-head"><h3>Answer review</h3><span class="panel-sub">Correct answers and core concepts</span></div><div class="review-list">${state.exam.map((q,i)=>{const a=state.answers[q.id],hasAnswer=a!==undefined&&(!Array.isArray(a)||a.length>0),ok=hasAnswer&&answerCorrect(q,a),right=correctLabel(q),yours=answerLabel(q,a);return `<article class="review-item"><div class="card-bottom"><span class="tag">${state.examMeta.blueprint?esc(blueprintCategory(q)+' · '):''}${esc(q.lecture)} · ${esc(difficulty(q))}</span><span style="color:${ok?'var(--green)':'var(--red)'};font-weight:700;font-size:10px">${!hasAnswer?'Not answered':ok?'✓ Correct':'✕ Review'}</span></div><h4>${i+1}. ${esc(q.prompt)}</h4><div class="tiny"><b>Correct answer:</b> ${esc(right)}</div>${hasAnswer&&!ok?`<div class="tiny"><b>Your answer:</b> ${esc(yours)}</div>`:''}<p><b>Core concept:</b> ${esc(q.explanation)}</p><p class="tiny"><b>Source:</b> ${esc(q.source?.file||'Lecture material')}, slide/page ${esc(q.source?.page??'not specified')}</p></article>`}).join('')}</div></div>`;bindView();}
function bindView(){
  $$('[data-nav]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.nav)));
  $$('[data-lecture]').forEach(b=>b.addEventListener('click',()=>{const list=shuffle(state.questions.filter(q=>q.lecture===b.dataset.lecture));startExam(list,{label:b.dataset.lecture,difficulty:'All difficulties'});}));
  $$('[data-start-lecture]').forEach(b=>b.addEventListener('click',()=>{const selectedDiff=state.view==='practice'?state.examDifficulty:state.bankDifficulty;const list=shuffle(state.questions.filter(q=>q.lecture===b.dataset.startLecture&&(selectedDiff==='all'||difficulty(q)===selectedDiff)));startExam(list,{label:b.dataset.startLecture,difficulty:selectedDiff==='all'?'All difficulties':selectedDiff});}));
  $$('[data-action]').forEach(b=>b.addEventListener('click',()=>action(b.dataset.action)));
  const search=$('#bankSearch');if(search)search.addEventListener('input',()=>{state.search=search.value;const pos=search.selectionStart;render();const next=$('#bankSearch');next.focus();next.setSelectionRange(pos,pos)});
  const filter=$('#bankLecture');if(filter)filter.addEventListener('change',()=>{state.lectureFilter=filter.value;render()});
  const bankDiff=$('#bankDifficulty');if(bankDiff)bankDiff.addEventListener('change',()=>{state.bankDifficulty=bankDiff.value;render()});
  const examDiff=$('#examDifficulty');if(examDiff)examDiff.addEventListener('change',()=>{state.examDifficulty=examDiff.value;const n=state.questions.filter(q=>state.examDifficulty==='all'||difficulty(q)===state.examDifficulty).length;$('#examAvailable').textContent=`${n} questions match this difficulty.`});
  $$('[data-jump]').forEach(b=>b.addEventListener('click',()=>{state.index=Number(b.dataset.jump);renderExam()}));
  $$('.option input').forEach(inp=>inp.addEventListener('change',()=>{const q=state.exam[state.index];if(state.checked[q.id])return;const i=Number(inp.value);if(q.type==='multi'){let a=state.answers[q.id]||[];a=inp.checked?[...a,i]:a.filter(x=>x!==i);state.answers[q.id]=a}else state.answers[q.id]=i;renderExam()}));
  const card=$('#flashCard');if(card)card.addEventListener('click',()=>{state.flashBack=!state.flashBack;render()});
  const importInput=$('#importProgressFile');if(importInput)importInput.addEventListener('change',()=>importProgressFile(importInput.files?.[0]));
}
function exportProgress(){const payload={app:'StudyDeck',course:state.course.id,exportedAt:new Date().toISOString(),progress:courseProgress()};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${state.course.id}-studydeck-progress.json`;a.click();URL.revokeObjectURL(url);}
function importProgressFile(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const backup=JSON.parse(reader.result);if(backup.course!==state.course.id||!backup.progress)throw new Error('This backup is not for the currently selected course.');if(!confirm('Import this backup and replace the saved progress for this course?'))return;const all=loadProgress();all[state.course.id]=backup.progress;saveProgress(all);render();alert('Progress backup imported.');}catch(e){alert(`Could not import backup: ${e.message}`)}};reader.readAsText(file);}
function action(a){
  if(a==='build-blueprint-exam'){buildBlueprintExam();return;}
  if(a==='build-exam'){const lecture=$('#examLecture').value,count=$('#examCount').value,mode=$('#examMode').value,diff=$('#examDifficulty').value;let list=state.questions.filter(q=>(lecture==='all'||q.lecture===lecture)&&(diff==='all'||difficulty(q)===diff));if(mode==='random')list=shuffle(list);if(count!=='all')list=list.slice(0,Number(count));startExam(list,{label:lecture==='all'?'Mixed exam':lecture,difficulty:diff==='all'?'All difficulties':diff});return;}
  if(a==='check-answer'){checkCurrentAnswer();return;}if(a==='next-q'){state.index=Math.min(state.index+1,state.exam.length-1);renderExam();return;}if(a==='prev-q'){state.index=Math.max(0,state.index-1);renderExam();return;}if(a==='submit-exam'){submitExam();return;}if(a==='toggle-flag'){toggleFlag(state.exam[state.index].id);renderExam();return;}
  if(a==='exit-exam'){if(confirm('Exit this exam? Your unfinished answers will not be added to completed-session analytics.'))setView('practice');return;}if(a==='back-practice'){setView('practice');return;}
  if(a==='flash-flip'){state.flashBack=!state.flashBack;render();return;}if(a==='flash-next'){state.flashIndex=(state.flashIndex+1)%state.questions.length;state.flashBack=false;render();return;}if(a==='flash-prev'){state.flashIndex=(state.flashIndex-1+state.questions.length)%state.questions.length;state.flashBack=false;render();return;}
  if(a==='retry-wrong'){const p=courseProgress(),list=shuffle(state.questions.filter(q=>p.answered[q.id]===false));startExam(list,{label:'Incorrect question review',difficulty:'Mixed difficulties'});return;}
  if(a==='retry-flagged'){const p=courseProgress(),list=shuffle(state.questions.filter(q=>p.flagged[q.id]));startExam(list,{label:'Flagged question review',difficulty:'Mixed difficulties'});return;}
  if(a==='export-progress'){exportProgress();return;}if(a==='import-progress'){$('#importProgressFile')?.click();return;}
  if(a==='reset-progress'&&confirm('Reset all saved progress for this course on this device? This cannot be undone unless you exported a backup.')){const p=loadProgress();delete p[state.course.id];saveProgress(p);render();return;}
}
init();
