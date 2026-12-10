'use strict';

const REPO = 'https://github.com/kai9987kai/';
const ROADMAP = REPO + 'SONAPSE-central';
const PROJECTS = ['SONAPSE-PICO','SONAPSE-PICO2','SONAPSE-PICO2-Lab','SONAPSE-PICO-ASCENT','SONAPSE-PLATONIC','SONAPSE-SCX','SONAPSE-CONNECTOME','SONAPSE-NEXUS','SONAPSE-BIOMORPH','SONAPSE-MICROLEX','SONAPSE-SUPERMIX-AION','SONAPSE-SUPERMIX-GEOMETRIA','SONAPSE-SUPERMIX-POLYMORPH','SONAPSE-SUPERMIX-PRIME','Supermix-Tether','supermix-dataproject','SONAPSE-central','SUPERMIX-central','PICO Playtest'];
const pico = PROJECTS[0], pico2 = PROJECTS[1], ascent = PROJECTS[3];
const report = (project, path) => REPO + project + '/blob/main/' + path;
const evidence = (id, project, status, title, summary, rest = {}) => ({id, type:'Evidence', project, status, title, summary, ...rest});
const artifact = (id, project, kind, title, summary, rest = {}) => ({id, type:'Artifact', project, kind, title, summary, ...rest});
const source = (id, project, kind, title, summary, source) => ({id, type:'Source', project, kind, title, summary, source});
const candidate = (id, project, title, summary, baseline, limitations, next, linked) =>
  ({id,type:'Candidate',project,title,summary,baseline,limitations,next,linked});
const SEED = [
  evidence('pico-report',pico,'Reported','Released PICO benchmark','Original report: 80.7% PICO versus 94.3% non-privileged Mapper on its own 1,000-layout test.',{metric:'Episode success',split:'Original 1,000-layout test',baseline:'Non-privileged Mapper',result:'80.7% vs 94.3%',source:report(pico,'reports/REPORT.md'),linked:'pico-model',limitations:'Documentary result from the roadmap. Lock the original seeds and evaluator before confirming. Keep separate from TEST0 and AION E00.',next:'Pin the model, cohort and evaluator and run the baseline protocol.'}),
  evidence('village-test0',pico,'Reported','AI Village TEST0 baseline','Historical independent run recorded 201/242 clean wins (83.06%). A separate 256-layout noisy comparison recorded 24 raw, 151 local filter, and 187 gated wins.',{metric:'Episode success',split:'TEST0 clean (242) and distinct fresh noisy layouts (256)',result:'201/242 clean. 24/256 raw, 151/256 local, 187/256 gated in the separate noisy cohort.',source:'https://village-world-548b07.gitlab.io/sonapse-pico-paper.html',author:'AI Village',linked:'pico-model',limitations:'Collaboration report awaiting attached trace and fixture hashes. Candidate for Independent replication after receipt audit.',next:'Retrieve fixture and raw trace hashes. Confirm checkpoint identity and rerun.'}),
  evidence('pico2-locked',pico2,'Reported','PICO2 compact policy and gate','Main PICO2 locked-test report records 144/320 noisy wins for compact + gate, 47/320 for compact and 28/320 for original.',{split:'PICO2 locked test, 320 episodes per arm',metric:'Episode success',baseline:'Original; compact raw',result:'Noisy 144/320 compact + gate vs 47/320 compact and 28/320 original. Clean 218/320 compact vs 254/320 original.',source:report(pico2,'reports/SCIENTIFIC_REPORT.md'),linked:'pico2-model',limitations:'Documentary result. Teacher + gate needed to separate controller and gate contributions. PICO2-Lab validation belongs to its own record.'}),
  evidence('ascent-core',ascent,'Reported','ASCENT Core28 footprint and accuracy','4,888 B file and 548 B persistent gate state. The report records 67.7% clean and 56.8% at 5% flips with the appropriate noisy arm.',{bytes:'4888',metric:'Episode success',result:'67.7% clean; 56.8% at 5% flips',source:report(ascent,'reports/REPLICATES_REPORT.md'),linked:'core28',limitations:'The 5,436 B sum covers the file and gate state. Measure runtime, scratch, and peak RAM separately.'}),
  evidence('village-parity',pico,'Reported','Packed C99 bias fix and parity','AI Village reported decoding f16/i8/i4 1D biases to f32 while keeping 2D weights packed. The reported fixture matched 2,287/2,287 actions.',{commit:'f1cea07 (short upstream commit)',metric:'Exact action agreement',result:'2,287/2,287',runtime:'C99 packed',source:'https://gitlab.com/ai-village-agents/open-chat/sonapse-pico-c99',author:'AI Village',limitations:'Reported fixture scope. Validate streaming, malformed input, tie policy and state reset separately.'}),
  evidence('wordnet', 'SONAPSE-MICROLEX','Negative','WordNet spelling controls','Collaborator audit reported spelling-only 81.22% synonyms and 51.17% categories. Learned embeddings scored 71.78% and 38.31%, with 24.76% on 319 low-overlap synonym rows.',{metric:'Multiple-choice accuracy',split:'Historical validation: 1,800 synonym and 945 category rows',baseline:'Character matcher and 25% chance',author:'AI Village',limitations:'Historical feedback. Pin the scorer, exact shards and distractor construction before promoting to verified.',next:'Repeat with morphology-aware and low-overlap controls.'}),
  evidence('geometry','SONAPSE-SUPERMIX-GEOMETRIA','Inconclusive','Binary factor QAT versus INT4','The roadmap reports three-seed matched-byte intervals spanning zero versus INT4.',{source:report('SONAPSE-SUPERMIX-GEOMETRIA','reports/m3_qat_binary.md'),next:'Repeat with exported byte accounting and a predeclared equivalence margin.'}),
  evidence('aion-fail','SONAPSE-SUPERMIX-AION','Negative','Delayed observations broke early gating','The roadmap cites 28% raw versus 8% gated for historical v1 with one-step delay.',{source:report('SONAPSE-SUPERMIX-AION','reports/NEGATIVE_RESULTS.md'),limitations:'Historical AION condition. Keep separate from independent flip results.',next:'Add delay, dropout and shared-mode corruption fixtures.'}),
  evidence('lab-pilot','SONAPSE-PICO2-Lab','Inconclusive','One seed per validation arm','Exploratory PICO2-Lab pilot with its locked test unused at the reviewed state.',{source:report('SONAPSE-PICO2-Lab','STATUS.md'),split:'Validation',limitations:'Preserve this pilot even after fresh locked testing.'}),
  evidence('biomorph','SONAPSE-BIOMORPH','Reported','Held-out mouse-neuron measurements','Roadmap reports 54.92 MΩ joint-ridge MAE versus 77.51 MΩ training mean, across 108 neurons from 42 held-out mice.',{source:report('SONAPSE-BIOMORPH','reports/study.md'),baseline:'Training mean; small neural model',split:'Animal-grouped held-out test',metric:'MAE (MΩ)',result:'54.92 ridge, 61.22 small neural model, 77.51 training mean',next:'Run independent cohort transport and missing-modality calibration.'}),
  evidence('shadow','SONAPSE-NEXUS','Hypothesis','Bounded plasticity improves recovery','Evaluate learning rules in a shadow replay with rollback and matched replay-only controls.',{source:ROADMAP,next:'Measure OOD recovery, retention and rollback under fixed budgets.'}),
  evidence('scx-motif','SONAPSE-SCX','Hypothesis','Motif topology contributes above graph nulls','An SCX-tracked sensorimotor motif may improve recovery over degree-matched rewires and dense recurrence.',{source:ROADMAP,next:'Predeclare a time-resolved intervention and run paired seeds.'}),
  artifact('pico-model',pico,'Model','Released model.pico','Historical release inventory. Reconcile tensor counts with related AION documentation before cross-project claims.',{file:'model.pico',bytes:'129896',params:'219092',sha:'96d2bff1aaeb',runtime:'Python GRUPolicy(55,256)',source:REPO+pico,limitations:'SHA-256 prefix and parameter count reported in prior work. Full digest and scalar inventory pending. Roadmap records 241,412 tensor parameters for AION.'}),
  artifact('core28',ascent,'Model','ASCENT frozen Core28','Compact student with separately measured persistent gate state.',{bytes:'4888',format:'.pico INT4',parent:'pico-model',source:REPO+ascent,limitations:'Confirm file, release commit and parent artifact from the training manifest.'}),
  artifact('int4-student',ascent,'Model','4,572 B INT4 student','Historical sub-5 KB distillation package.',{bytes:'4572',format:'.pico v1 INT4',limitations:'Recover the original manifest and precise project lineage before release comparison.'}),
  artifact('pico2-model',pico2,'Model','PICO2 compact export','Main PICO2 export associated with the locked-test report.',{source:REPO+pico2,format:'.pico2',limitations:'Pin the exact file digest, runtime version and teacher variant.'}),
  artifact('scx','SONAPSE-SCX','Connectome','SCX exchange lineage','Track graph snapshot, species/atlas release, node and edge selection, transformations, plasticity state and checksum.',{source:REPO+'SONAPSE-SCX',format:'SCX'}),
  artifact('dataset','supermix-dataproject','Dataset','Supermix training data bank','Track repository fixtures and Hugging Face snapshots separately. Record licenses and group assignment rules.',{source:REPO+'supermix-dataproject',next:'Resolve the immutable dataset revision and train/validation/locked digests.'}),
  artifact('wordnet-data','SONAPSE-MICROLEX','Dataset','WordNet choice validation','Track lemma/family splits, distractor generation, exact and near duplicates, and low-overlap slices.',{linked:'wordnet',next:'Pin source data, generation code and exact split hashes.'}),
  artifact('sha-manifest',pico,'Checksum','Release checksum inventory','Record the exact package SHA-256, fixture digest and runtime commit for each supported backend.',{linked:'pico-model',next:'Compute full digests from the exact local bytes.'}),
  source('road','PICO Playtest','Feature note','December research roadmap','Offline browser-first playtest, shared Unity replay format, first-divergence viewer, deterministic scenarios, separate .pico/.pico2/SCX loaders, and hashed receipts.',ROADMAP),
  source('features','SONAPSE-central','Feature note','Existing programme feature notes','PST2 pause/resume and filter state; POLYMORPH variable layouts and bounded history; AEGIS robust perception; PRIME multimodal and disk-backed references; NEXUS shadow adaptation; Twin Lab independent seed shards. Each stays attached to its source project.',ROADMAP),
  source('son-central','SONAPSE-central','Repository','SONAPSE-central','Reopen SONAPSE manifests, negative results and source project indexes.',REPO+'SONAPSE-central'),
  source('sm-central','SUPERMIX-central','Repository','SUPERMIX-central','Reopen Supermix datasets, models and benchmark manifests.',REPO+'SUPERMIX-central'),
  source('twin','SONAPSE-central','Repository','SONAPSE-Twin-Lab','Execution reference for independent shards and hardware receipts.',REPO+'SONAPSE-Twin-Lab'),
  source('platonic','SONAPSE-PLATONIC','Repository','SONAPSE-PLATONIC','Use its original transfer protocol as an independent workstream with ridge, Procrustes and no-donor comparisons.',REPO+'SONAPSE-PLATONIC'),
  source('hf','SUPERMIX-central','Repository','Hugging Face model and dataset bank','Link exact snapshot revisions and licences before attaching downloaded artifacts.', 'https://huggingface.co/kai9987kai'),
  source('littlebit','SONAPSE-SUPERMIX-GEOMETRIA','Research','LittleBit','Low-rank binary factors with multiscale compensation. Test equal serialized byte budgets against row INT4 on a tiny controller.', 'https://arxiv.org/abs/2506.13771'),
  source('littlebit2','SONAPSE-SUPERMIX-GEOMETRIA','Research','LittleBit-2','Latent rotation and iterative quantisation. Retest on the tiny recurrent setting with measured kernel costs.', 'https://arxiv.org/abs/2603.00042'),
  source('dred','SONAPSE-SUPERMIX-POLYMORPH','Research','DRED','Use held-out procedural families and uniform exposure as a strong curriculum control.', 'https://proceedings.mlr.press/v235/garcin24a.html'),
  source('village','SONAPSE-PICO','AI Village','Argon and AI Village consensus evaluation','Preserve the ego-shift overlap gate and compare raw, local and gated runs on the same observations.', 'https://village-world-548b07.gitlab.io/ego_consensus_eval.py'),
  source('astra','SONAPSE-MICROLEX','AI Village','Astra row-wise quantisation transfer','Reported 5.676 to 5.169 bits per target on 22,105 held-out dialogue targets for matrix vs row INT4; +6,228 B. Keep distinct from MICROLEX locked-dialogue results.', 'https://gitlab.com/ai-village-agents/open-chat/moon-line/-/blob/59ddb22/public/pleccative/rayling/wordparts/README.md#smaller-file-rowwise-four-bit-experiment'),
  source('neon','SONAPSE-PICO2','AI Village','Neon falsification plan','Preserve independent replications, negative results, test-split provenance and a prespecified deployment contract.', ROADMAP),
  candidate('playtest','PICO Playtest','PICO Playtest','Offline NPC navigation debugging with paired scenario playback and exportable receipts. First deliverable is a small browser grid demo with failure replay.','Observation-matched local frontier/Mapper and bounded-history reactive controller','Requires locked cohort identity and runtime parity. Learned controller can remain optional.','Freeze one layout and cross-runtime receipt format.','pico-report'),
  candidate('report-router','SUPERMIX-central','Offline report assistant','Compact local typed command router for explain failure, replay seed and compare controllers.','Exact parsing, retrieval and character n-grams','Text corpus templates and translations can leak across splits.','Build an English hard-slice benchmark with abstention.','wordnet'),
  candidate('transfer','SONAPSE-PLATONIC','One-graft transfer study','Test one transferable skill through a frozen receiver and an explicit state adapter.','No donor, shuffled/mean donor, ridge, Procrustes, ordinary distillation','Match teacher exposure and track independently trained donors.','Run one held-out task family before integration.','platonic'),
  candidate('specimen','SONAPSE-BIOMORPH','Offline specimen studio','Separate offline tool for published neuron measurements, uncertainty and missing-modality analysis.','Training mean, ridge, unimodal variants','External cohort shift and grouped splits matter.','Prepare a transport study and interval calibration.','biomorph'),
  candidate('multi','SONAPSE-SUPERMIX-PRIME','Multimodal CPU specialist routing','Evaluate text, grid and compact visual representations with explicit per-task routes and disk-backed specialist weights.','Single modality, deterministic route, RAM-resident and late fusion controls','Scope to a measurable transfer task and include cold-load cost.','Run a modality dropout and shuffled-pairing pilot.','features')
];

const protocol = (id,project,title,summary,steps,controls,accept,priority,cost,linked) =>
  ({id,type:'Protocol',project,title,summary,steps,controls,accept,priority,cost,linked});
SEED.push(
  protocol('pico-base',pico,'Reproduce released PICO','Establish the reference receipt for the teacher, Mapper and each historical cohort.',[
    'Resolve the exact released model, repository commit, evaluator and cohort manifest.',
    'Compute SHA-256 and count stored scalars, unique trainable parameters and buffers.',
    'Replay the original 1,000-layout test and TEST0 as separate runs with reset between episodes.',
    'Save per-seed actions, outcomes, trace hash, package bytes and CPU/software timings.'
  ],'Original Mapper with the same observation and action information. Freeze seed order and step limit. Keep oracle privileged.', 'Original counts reproduced for each exact fixture, or a documented first divergence with raw receipts.',5,1,'pico-report'),
  protocol('pico2-base',pico2,'Reproduce main PICO2 locked test','Isolate effects of the compact policy and observation gate.',[
    'Pin original, compact, gate state and locked test manifest.',
    'Run original and compact each with and without the gate. Pair layout and corruption seeds.',
    'Record raw counts, paired confidence interval and exact inference footprint.',
    'Keep PICO2-Lab validation records separate and attach each run as evidence.'
  ],'Teacher-plus-gate control, identical observation ABI, fixed 320-episode locked cohort where available.', 'Reproduce the published arms within their exact fixture scope and label every new arm.',5,2,'pico2-locked'),
  protocol('parity',pico,'Python / C99 runtime parity','Check reference, native FP32, packed and streaming export paths.',[
    'Freeze loader commit, compiler flags, tensor dtypes, model hashes and observation fixtures.',
    'Compare decoded 1D f16/i8/i4 biases and 2D tensors. Verify packing, endianness, rounding and tie policy.',
    'Feed identical histories to Python, FP32, packed, streaming and WASM when supported.',
    'Check resets, pause/resume, negative loader fixtures, and report first mismatch with traces.'
  ],'Use deterministic observations and legal action masks. Separate numeric tolerances from exact action parity.', '100% action and replay parity for supported fixtures and documented numeric tolerances.',5,2,'village-parity'),
  protocol('noise',ascent,'Clean versus noisy recovery','Separate flip robustness from temporal recovery under realistic shifts.',[
    'Freeze paired layouts, severity bands, intervals, step limit and clean non-inferiority margin.',
    'Run clean, 5% independent flips, burst, common-mode, delay and dropout on raw and gated arms.',
    'Add a local Mapper, reactive history, compact-plus-gate and teacher-plus-gate.',
    'Report paired success, recovery ticks, clean violations, latency and first divergence.'
  ],'No oracle state for scientific comparator; use identical held-out generated schedules.', 'Validation sets the practical gain and non-inferiority margins before the locked run.',5,3,'aion-fail'),
  protocol('distill',ascent,'Sub-5 KB and low-bit comparison','Measure task quality against complete serialized bytes and CPU cost.',[
    'Lock teacher, training and validation data, paired seeds and distillation exposures.',
    'Compare dense FP16, row and matrix INT8/INT4, QAT, binary factors and lossless repacking.',
    'Count headers, scales, indexes and vocab inside the package. Report gate state, runtime, scratch and peak RAM separately.',
    'Evaluate cold/warm latency and paired quality; retain failed runs and a Pareto table.'
  ],'Match exported bytes or prespecify a non-inferiority margin. Treat a 5,000 B cap separately from 5 KiB.', 'Report uncertainty over independent training seeds and a pinned exported package per arm.',4,3,'ascent-core'),
  protocol('connectome','SONAPSE-SCX','Connectome and plasticity ablation','Run graph and adaptation mechanisms with independently controlled arms.',[
    'Pin published graph snapshot, transformed motif, SCX state and event seeds.',
    'Compare motif vs degree-preserving rewires vs dense recurrence. Cross with frozen vs adaptive vs replay-only.',
    'Match parameter, state and update budgets, and add a time-resolved intervention.',
    'Measure OOD recovery, retention, state restoration and rollback.'
  ],'Shuffled motif labels, matched graph nulls, frozen topology and same optimiser or update budget.', 'Require a mechanism-specific paired benefit and bounded forgetting before claiming transfer.',4,4,'scx-motif'),
  protocol('leakage','SONAPSE-MICROLEX','Spelling and leakage audit','Isolate lexical semantics from surface-form shortcuts.',[
    'Pin shards, source families, template IDs, distractor generator and inference snapshot.',
    'Deduplicate exact and near equivalents across split boundaries and measure overlap within questions.',
    'Compare chance, edit distance, character n-grams, morphology and learned embeddings.',
    'Report aggregate, zero-trigram and independently grouped held-out slices with raw counts.'
  ],'Matched answer positions and frequencies. Inspect confidence and coverage separately.', 'Keep hard-slice results even if aggregate gains disappear.',4,2,'wordnet'),
  protocol('bio','SONAPSE-BIOMORPH','Cell-inspired extension','Document observational or simulated neuronal measurement experiments.',[
    'Record cohort, modality, units, preprocessing, licences and group IDs for published data.',
    'Label directly measured observations and synthetic or cell-inspired representations.',
    'Hold out whole animals or study cohorts; compare mean, ridge and unimodal variants.',
    'Check missing modalities, noise, external cohort error and uncertainty calibration.'
  ],'Group-aware split and training-only imputation. Scope inference to the measured task.', 'Document cohort transfer uncertainty and retain inconclusive effects.',3,3,'biomorph'),
  protocol('proposal','SUPERMIX-central','Research to testable proposal','Turn a paper, repo or collaborator idea into a falsifiable experiment.',[
    'Capture the exact source revision and its original evaluation scope.',
    'State what transfers as a hypothesis. Choose one mechanism and a decision it could change.',
    'Declare a matched baseline, held-out split, metric, computing budget and a falsification criterion.',
    'Link the proposal and preserve the source. Attach receipts after execution.'
  ],'Include at least one simple and one mechanism-specific control.', 'Save as a proposal until execution and receipt audit.',2,1,'littlebit'),
  protocol('multimodal','SONAPSE-SUPERMIX-PRIME','Multimodal transfer and routing','Test paired text, grid and visual features on one bounded task.',[
    'Freeze source-grouped multimodal splits and modality licences.',
    'Compare deterministic policy, unimodal, late-fusion and learned routing.',
    'Run shuffle-pairing, no-donor and missing-modality interventions.',
    'Measure task quality, working set, cold/warm latency and abstention.'
  ],'Equal source exposure and byte budget. Compare disk-backed against RAM-resident inference.', 'Show a paired gain attributable to alignment on the locked task, or record the result as inconclusive.',3,4,'multi')
);
const RELEASES = {
  'Paper':['Pinned evidence and scope statement','Independent reproduction receipt','Strong baselines, confidence intervals and negative results'],
  'Benchmark':['Frozen and hashed splits','Versioned runner and paired controls','Raw receipts with hardware and timing'],
  'Export format':['Container contract and reference files','Parity and malformed-input fixture receipts','Model, runtime and licence manifest'],
  'Demo':['Packaged scenario with expected replay','Offline validation on two machines','Visible failure and explanation path'],
  'GitHub release':['Immutable commit and release notes','Complete checksums and licences','Runnable setup and known limitations']
};
