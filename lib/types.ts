export type Party = {
  id: string;
  name: string;
  code: string;
  created_at: string;
};

export type Photo = {
  id: string;
  party_id: string;
  storage_path: string;
  image_url: string;
  approved: boolean;
  created_at: string;
};
