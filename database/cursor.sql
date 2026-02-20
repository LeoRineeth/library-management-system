DELIMITER //

CREATE PROCEDURE CalculateTotalFines(IN user_id INT, OUT total_fine DECIMAL(10,2))
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE fine DECIMAL(10,2);
    DECLARE cur CURSOR FOR SELECT FineAmount FROM BorrowRecords WHERE UserID = user_id AND (Status = 'Overdue' OR FineAmount > 0);
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    SET total_fine = 0;

    OPEN cur;

    read_loop: LOOP
        FETCH cur INTO fine;
        IF done THEN
            LEAVE read_loop;
        END IF;
        SET total_fine = total_fine + fine;
    END LOOP;

    CLOSE cur;
END;
//

DELIMITER ;
