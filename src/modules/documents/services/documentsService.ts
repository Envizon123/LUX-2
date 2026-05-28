export const documentsService = {
  getDocuments: async (patientId?: string) => {
    // Return sample list of patient documents
    return [
      { id: "doc-1", name: "CNS Statement", category: "Insurance", date: "2026-04-20", type: "PDF" },
      { id: "doc-2", name: "Blood Test Report", category: "Lab", date: "2026-05-10", type: "PDF" },
      { id: "doc-3", name: "Medical Letter", category: "Referral", date: "2026-03-18", type: "DOC" },
    ];
  },

  uploadDocument: async (file: File) => {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, filename: file.name };
  },
};

export default documentsService;
