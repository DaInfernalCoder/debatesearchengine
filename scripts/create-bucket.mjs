import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

// Load env vars from .env.local
const envFile = readFileSync('.env.local', 'utf-8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createBucket() {
  // First check if bucket already exists
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  
  if (listError) {
    console.error('Error listing buckets:', listError);
    process.exit(1);
  }
  
  const existingBucket = buckets?.find(b => b.name === 'documents');
  
  if (existingBucket) {
    console.log('Bucket "documents" already exists');
    return;
  }
  
  // Create the bucket
  const { data, error } = await supabase.storage.createBucket('documents', {
    public: false,
    fileSizeLimit: 52428800, // 50MB limit
  });
  
  if (error) {
    console.error('Error creating bucket:', error);
    process.exit(1);
  }
  
  console.log('Bucket "documents" created successfully:', data);
}

createBucket();
