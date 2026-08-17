CREATE TABLE `calendar_events` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`course_id` text DEFAULT '' NOT NULL,
	`teacher_id` text DEFAULT '' NOT NULL,
	`start_at` text NOT NULL,
	`end_at` text NOT NULL,
	`location` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'scheduled' NOT NULL,
	`sync_status` text DEFAULT 'local' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`teacher_id` text DEFAULT '' NOT NULL,
	`duration_weeks` integer DEFAULT 6 NOT NULL,
	`start_date` text DEFAULT '' NOT NULL,
	`end_date` text DEFAULT '' NOT NULL,
	`capacity` integer DEFAULT 10 NOT NULL,
	`default_class_minutes` integer DEFAULT 120 NOT NULL,
	`location` text DEFAULT 'artmart studio' NOT NULL,
	`status` text DEFAULT 'planning' NOT NULL,
	`program` text DEFAULT '' NOT NULL,
	`assignments` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `finance_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`category` text DEFAULT 'other' NOT NULL,
	`amount` integer DEFAULT 0 NOT NULL,
	`date` text NOT NULL,
	`counterparty_type` text DEFAULT '' NOT NULL,
	`counterparty_id` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'planned' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reminders` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`due_at` text NOT NULL,
	`repeat_rule` text DEFAULT 'once' NOT NULL,
	`linked_type` text DEFAULT '' NOT NULL,
	`linked_id` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`priority` text DEFAULT 'normal' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`passport` text DEFAULT '' NOT NULL,
	`instagram` text DEFAULT '' NOT NULL,
	`course_id` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`history_note` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `teachers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`specialty` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`legal_name` text DEFAULT '' NOT NULL,
	`tax_id` text DEFAULT '' NOT NULL,
	`bank_account` text DEFAULT '' NOT NULL,
	`fee` integer DEFAULT 0 NOT NULL,
	`paid_amount` integer DEFAULT 0 NOT NULL,
	`payment_status` text DEFAULT 'unpaid' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
INSERT INTO `teachers` (`id`,`name`,`specialty`,`email`,`phone`,`legal_name`,`tax_id`,`bank_account`,`fee`,`paid_amount`,`payment_status`,`status`) VALUES
('t1','Ռուբեն Պապ','Կավագործություն','ruben@artmart.am','+374 91 234 115','ՌՈՒԲԵՆ ՊԱՊ ԱՁ','01234567','1570001234567890',240000,120000,'partial','active'),
('t2','Սարգիս Մնացականյան','Օծանելիքի արվեստ','sargis@artmart.am','+374 99 840 440','ՍԱՐԳԻՍ ՄՆԱՑԱԿԱՆՅԱՆ ԱՁ','02834116','1570009876543210',300000,300000,'paid','active'),
('t3','Սուրեն Մանվելյան','Ֆոտոգրաֆիա','suren@artmart.am','+374 77 410 500','ՍՈՒՐԵՆ ՄԱՆՎԵԼՅԱՆ ԱՁ','01422891','2050023456781001',280000,0,'unpaid','active'),
('t4','Գոռ Մալյան','Հայկական տառարվեստ','gor@artmart.am','+374 95 103 405','ԳՈՌ ՄԱԼՅԱՆ ԱՁ','01995342','2050098765431002',210000,0,'unpaid','active');
--> statement-breakpoint
INSERT INTO `courses` (`id`,`name`,`teacher_id`,`duration_weeks`,`start_date`,`end_date`,`capacity`,`default_class_minutes`,`location`,`status`,`program`,`assignments`) VALUES
('c1','Կավագործություն','t1',8,'2026-07-13','2026-08-31',12,120,'artmart studio','active','Նյութեր և գործիքներ; ձև և տեքստուրա; գեղարվեստական լեզու','Ստեղծել առաջին աշխատանքը'),
('c2','Օծանելիքի արվեստ','t2',6,'2026-07-20','2026-08-24',10,180,'artmart studio','active','Նոտաներ; կոմպոզիցիա; անհատական բույր','Անհատական բույրի բրիֆ'),
('c3','Ֆոտոգրաֆիա','t3',6,'2026-09-05','2026-10-18',15,120,'Abovyan studio','enrollment','Լույս; կոմպոզիցիա; պատմություն','Քաղաքային ֆոտոշարք'),
('c4','Հայկական տառարվեստ','t4',6,'2026-09-12','2026-10-17',10,120,'artmart studio','enrollment','Կառուցվածք; ռիթմ; լիգատուրա','Անհատական բառաշար');
--> statement-breakpoint
INSERT INTO `students` (`id`,`name`,`email`,`phone`,`passport`,`instagram`,`course_id`,`status`,`history_note`) VALUES
('s1','Անի Մկրտչյան','ani.mk@gmail.com','+374 95 441 230','AN0645211','@ani.makes','c1','active','7/8 դաս, ակտիվ մասնակցություն'),
('s2','Նարեկ Սարգսյան','narek.s@gmail.com','+374 98 260 188','','@narek.frames','c3','enrolled','Գրանցվել է Instagram-ից'),
('s3','Մարի Ղազարյան','mari.g@gmail.com','+374 77 903 561','AM0477102','@marig','c2','active','Վճարման հիշեցում ուղարկել'),
('s4','Էլինա Պետրոսյան','elina.p@gmail.com','+374 43 885 214','','@elina.lettering','c4','enrolled','Գրանցվել է բաց դասից'),
('s5','Դավիթ Հարությունյան','davit.h@gmail.com','+374 91 335 770','','@davo.clay','c1','active','6/8 դաս'),
('s6','Լիլիթ Ավագյան','lilit.a@gmail.com','+374 55 601 442','AN0294312','@lilit.scents','c2','active','6/6 դաս, վճարումը ամբողջական');
--> statement-breakpoint
INSERT INTO `finance_entries` (`id`,`kind`,`category`,`amount`,`date`,`counterparty_type`,`counterparty_id`,`status`,`note`) VALUES
('f1','income','student_payment',105000,'2026-08-16','student','s6','paid','Օծանելիքի արվեստ — ամբողջական վճարում'),
('f2','income','student_payment',72000,'2026-08-15','student','s1','paid','Կավագործություն'),
('f3','income','student_payment',105000,'2026-08-14','student','s3','overdue','Օծանելիքի արվեստ'),
('f4','income','student_payment',35000,'2026-08-12','student','s2','partial','Ֆոտոգրաֆիա — կանխավճար'),
('f5','expense','teacher_fee',120000,'2026-08-20','teacher','t1','planned','Ռուբեն Պապ — հոնորարի 2-րդ մաս'),
('f6','expense','advertising',90000,'2026-08-18','course','c3','planned','Ֆոտոգրաֆիայի գովազդ');
--> statement-breakpoint
INSERT INTO `calendar_events` (`id`,`title`,`course_id`,`teacher_id`,`start_at`,`end_at`,`location`,`status`,`sync_status`) VALUES
('e1','Ֆոտոգրաֆիա — Դաս 1','c3','t3','2026-08-18T19:00','2026-08-18T21:00','Abovyan studio','scheduled','local'),
('e2','Թիմի պլանավորում','','','2026-08-19T11:00','2026-08-19T12:00','artmart studio','scheduled','local'),
('e3','Ֆոտոգրաֆիա — Դաս 2','c3','t3','2026-08-20T19:00','2026-08-20T21:00','Abovyan studio','scheduled','local'),
('e4','Օծանելիքի արվեստ','c2','t2','2026-08-22T12:00','2026-08-22T15:00','artmart studio','scheduled','local'),
('e5','Կավագործություն','c1','t1','2026-08-23T14:00','2026-08-23T16:00','artmart studio','scheduled','local');
--> statement-breakpoint
INSERT INTO `reminders` (`id`,`title`,`due_at`,`repeat_rule`,`linked_type`,`linked_id`,`status`,`priority`) VALUES
('r1','Միացնել Ֆոտոգրաֆիայի գովազդը','2026-08-17T16:00','once','course','c3','open','high'),
('r2','Վճարել Ռուբեն Պապի հոնորարը','2026-08-18T12:00','once','teacher','t1','open','high'),
('r3','Ուղարկել վճարման հիշեցումները','2026-08-17T15:00','weekly','finance','','open','normal'),
('r4','Ստուգել նոր կուրսի գրանցումները','2026-08-24T11:00','weekly','course','c4','open','normal');
