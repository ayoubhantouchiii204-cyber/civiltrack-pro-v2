const project = {
  contractFile: { name: 'test.pdf', size: 100 },
  documents: [{ documentType: 'contract', data: 'base64...' }]
};

const contractFile = project.contractFile; // user doesn't change it

let newDocs = [...project.documents];

const isNewContract = !project.contractFile || contractFile.name !== project.contractFile.name;

if (isNewContract) {
  console.log("Adding to newDocs!");
}

console.log("Documents intact?", newDocs[0].data === 'base64...');
