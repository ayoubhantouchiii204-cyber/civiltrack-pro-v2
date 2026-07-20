const contractFile = { name: 'test.pdf', content: 'base64...' };
let finalProjectData = {};
finalProjectData.contractFile = contractFile;
const isNewContract = !finalProjectData.contractFile || contractFile.name !== finalProjectData.contractFile.name;
console.log("isNewContract:", isNewContract);
