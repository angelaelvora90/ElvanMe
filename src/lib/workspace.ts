export interface CreatedBriefForm {
  formId: string;
  responderUri: string;
  title: string;
}

export interface FormResponseSummary {
  responseId: string;
  createTime: string;
  answers: Array<{ questionId: string; value: string }>;
}

export interface CreatedOrderSheet {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}

export async function createDesignBriefForm(
  accessToken: string,
  studioTitle = 'NTACE — Brief Créatif Client'
): Promise<CreatedBriefForm> {
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: studioTitle,
        documentTitle: studioTitle,
      },
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Erreur Google Forms (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  const safeFormId = encodeURIComponent(String(created.formId).trim());

  // Add structured creative brief questions via batchUpdate
  const batchRes = await fetch(
    `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            updateFormInfo: {
              info: {
                description:
                  "Formulaire officiel NTACE pour recueillir votre vision culturelle Bantu, vos couleurs et vos textes sur mesure.",
              },
              updateMask: 'description',
            },
          },
          {
            createItem: {
              item: {
                title: 'Nom de votre marque ou événement',
                questionItem: {
                  question: {
                    required: true,
                    textQuestion: { paragraph: false },
                  },
                },
              },
              location: { index: 0 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Service souhaité (Logo, Bannière, Flyer, CV, Vœux, Invitation)',
                questionItem: {
                  question: {
                    required: true,
                    textQuestion: { paragraph: false },
                  },
                },
              },
              location: { index: 1 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Style Bantu & inspirations souhaitées (Ndop, Or & Ébène, Terracotta...)',
                questionItem: {
                  question: {
                    required: false,
                    textQuestion: { paragraph: true },
                  },
                },
              },
              location: { index: 2 },
            },
          },
        ],
      }),
    }
  );

  if (!batchRes.ok) {
    const errText = await batchRes.text();
    throw new Error(`Erreur configuration formulaire: ${errText}`);
  }

  return {
    formId: created.formId,
    responderUri: created.responderUri,
    title: studioTitle,
  };
}

export async function fetchFormResponses(
  accessToken: string,
  formId: string
): Promise<FormResponseSummary[]> {
  const safeFormId = encodeURIComponent(formId.trim());
  const res = await fetch(
    `https://forms.googleapis.com/v1/forms/${safeFormId}/responses`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Lecture réponses impossible (${res.status}): ${errText}`);
  }
  const data = await res.json();
  const rawResponses = Array.isArray(data.responses) ? data.responses : [];
  return rawResponses.map((r: any) => {
    const answersMap = r.answers || {};
    const parsedAnswers = Object.entries(answersMap).map(
      ([questionId, ans]: [string, any]) => ({
        questionId,
        value:
          ans?.textAnswers?.answers?.map((a: any) => a.value).join(', ') || '—',
      })
    );
    return {
      responseId: String(r.responseId || ''),
      createTime: String(r.createTime || ''),
      answers: parsedAnswers,
    };
  });
}

export async function createAndSyncOrdersSheet(
  accessToken: string,
  orders: Array<{
    trackingCode: string;
    customerName: string;
    customerPhone: string;
    paymentMethod: string;
    paymentReference: string;
    status: string;
    totalAmountXaf: number;
    createdAt: string;
  }>
): Promise<CreatedOrderSheet> {
  const title = `NTACE — Suivi Commandes (${new Date().toLocaleDateString('fr-FR')})`;
  const createRes = await fetch(
    'https://sheets.googleapis.com/v4/spreadsheets',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: { title },
        sheets: [{ properties: { title: 'Commandes' } }],
      }),
    }
  );

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Erreur création Google Sheet (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  const spreadsheetId = String(created.spreadsheetId);
  const firstSheetTitle =
    created.sheets?.[0]?.properties?.title || 'Commandes';

  const rows = [
    [
      'Code Suivi',
      'Client',
      'Téléphone',
      'Mode Paiement',
      'Référence',
      'Statut',
      'Montant (FCFA)',
      'Date',
    ],
    ...orders.map((o) => [
      o.trackingCode,
      o.customerName,
      o.customerPhone,
      o.paymentMethod,
      o.paymentReference,
      o.status,
      String(o.totalAmountXaf),
      new Date(o.createdAt).toLocaleString('fr-FR'),
    ]),
  ];

  const safeSheetId = encodeURIComponent(spreadsheetId);
  const safeRange = encodeURIComponent(`${firstSheetTitle}!A1`);

  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeSheetId}/values/${safeRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );

  if (!updateRes.ok) {
    const errText = await updateRes.text();
    throw new Error(`Erreur écriture Google Sheet: ${errText}`);
  }

  return {
    spreadsheetId,
    spreadsheetUrl: String(created.spreadsheetUrl),
    title,
  };
}
