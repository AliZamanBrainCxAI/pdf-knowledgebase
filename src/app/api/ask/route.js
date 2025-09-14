import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const question = formData.get('question');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const uploadedFile = await openai.files.create({
      file: new File([buffer], file.name, { type: file.type }),
      purpose: 'assistants',
    });

    const assistant = await openai.beta.assistants.create({
      name: 'File QA Bot',
      model: 'gpt-3.5-turbo',
      tools: [{ type: 'file_search' }],
    });

    const thread = await openai.beta.threads.create({
      messages: [
        {
          role: 'user',
          content: question || 'Summarize this file for me.',
          attachments: [
            {
              file_id: uploadedFile.id,
              tools: [{ type: 'file_search' }],
            },
          ],
        },
      ],
    });

    const run = await openai.beta.threads.runs.createAndPoll(thread.id, {
      assistant_id: assistant.id,
    });

    if (run.status === 'completed') {
      const messages = await openai.beta.threads.messages.list(thread.id);
      const answer = messages.data[0].content[0].text.value;
      return NextResponse.json({ answer });
    }

    return NextResponse.json(
      { error: 'Run failed', details: run },
      { status: 500 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
