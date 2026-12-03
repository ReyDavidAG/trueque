update trueque.earning_rules set label = 'Mandas una idea' where code = 'idea';
update trueque.earning_rules set label = 'Tu idea pasa a revisión' where code = 'review';
update trueque.earning_rules set label = 'Tu idea llega a la feria' where code = 'selected';
update trueque.earning_rules set label = 'Tu idea se implementa' where code = 'done';
update trueque.earning_rules set label = 'Apoyas una idea', note = 'Si diera yemas, todos apoyarían todo.' where code = 'support';
