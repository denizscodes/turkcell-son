-- Add DELETE policy for rules table to allow rule management
CREATE POLICY "Allow service role delete rules" ON public.rules FOR DELETE USING (true);

-- Add UPDATE policy for rules table 
CREATE POLICY "Allow service role update rules" ON public.rules FOR UPDATE USING (true);