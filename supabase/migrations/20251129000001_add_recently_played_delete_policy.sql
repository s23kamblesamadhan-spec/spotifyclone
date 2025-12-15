-- Add DELETE policy for recently_played table
-- This allows users to delete their own recently played history

CREATE POLICY "Users can delete own recently played"
  ON public.recently_played FOR DELETE
  USING (auth.uid() = user_id);
