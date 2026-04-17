package com.example.studentmanagement.controller;

import com.example.studentmanagement.model.Announcement;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private List<Announcement> announcements = new ArrayList<>();
    private AtomicLong idCounter = new AtomicLong(1);

    public AnnouncementController() {
        // Add a default announcement
        announcements.add(new Announcement(
                idCounter.getAndIncrement(),
                "Welcome to the New Semester!",
                "Classes start on Monday. Please review your schedules in the dashboard. If you need assistance, please contact the administration.",
                LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE),
                "Admin"
        ));
    }

    @GetMapping
    public List<Announcement> getAllAnnouncements() {
        return announcements;
    }

    @PostMapping
    public Announcement addAnnouncement(@RequestBody Announcement announcement) {
        if (announcement.getDate() == null || announcement.getDate().isEmpty()) {
            announcement.setDate(LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE));
        }
        if (announcement.getAuthor() == null || announcement.getAuthor().isEmpty()) {
            announcement.setAuthor("Admin User");
        }
        announcement.setId(idCounter.getAndIncrement());
        
        // Add to the beginning so newest are first
        announcements.add(0, announcement);
        return announcement;
    }

    @DeleteMapping("/{id}")
    public void deleteAnnouncement(@PathVariable Long id) {
        announcements.removeIf(a -> a.getId().equals(id));
    }
}
